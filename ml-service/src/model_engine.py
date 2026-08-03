import logging
from pathlib import Path
import time
from typing import Any, Dict, List, Optional, Tuple
import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image

logger = logging.getLogger(__name__)


class ModelEngine:
    """Manages ONNX runtime session loading, pre/post-processing, and detection execution."""

    def __init__(self, model_path: str = "models/best_int8.onnx") -> None:
        self.model_path = model_path
        self.session: Optional[ort.InferenceSession] = None
        self._is_loaded: bool = False
        self.class_names: List[str] = [
            "aluminum_can_bad",
            "aluminum_can_good",
            "hdpe_bad",
            "hdpe_good",
            "paper_cup_bad",
            "paper_cup_good",
            "pet_bottle_bad",
            "pet_bottle_good",
            "plastic_cup_bad",
            "plastic_cup_good",
            "tin_can_bad",
            "tin_can_good",
        ]

    def load_model(self) -> None:
        """Warm-load the ONNX model into memory."""
        path = Path(self.model_path)
        if not path.is_absolute():
            # Resolve relative to project root (parent of src/)
            base_dir = Path(__file__).resolve().parent.parent
            path = base_dir / self.model_path

        if not path.exists():
            raise FileNotFoundError(f"ONNX model file not found at: {path}")

        logger.info("Loading ONNX runtime session from %s", path)
        self.session = ort.InferenceSession(str(path), providers=["CPUExecutionProvider"])
        self._is_loaded = True
        logger.info("ONNX runtime model successfully loaded into memory.")

    @property
    def is_loaded(self) -> bool:
        """Check if the model is currently loaded in memory."""
        return self._is_loaded and self.session is not None

    def preprocess(self, img: Image.Image) -> Tuple[Any, float, float, float]:
        """Transform RGB Pillow image to letterboxed float32 tensor (1, 3, 640, 640)."""
        orig_w, orig_h = img.size
        scale = min(640 / orig_w, 640 / orig_h)
        new_w = int(round(orig_w * scale))
        new_h = int(round(orig_h * scale))

        resized_img = img.resize((new_w, new_h), Image.Resampling.BILINEAR)
        padded_img = Image.new("RGB", (640, 640), (114, 114, 114))
        pad_x = (640 - new_w) / 2.0
        pad_y = (640 - new_h) / 2.0
        padded_img.paste(resized_img, (int(pad_x), int(pad_y)))

        img_data = np.array(padded_img, dtype=np.float32) / 255.0
        tensor = np.expand_dims(img_data.transpose(2, 0, 1), axis=0)
        return tensor, float(scale), float(pad_x), float(pad_y)

    def postprocess(
        self,
        raw_output: Any,
        orig_w: int,
        orig_h: int,
        conf_threshold: float = 0.25,
        iou_threshold: float = 0.45,
        scale: Optional[float] = None,
        pad_x: Optional[float] = None,
        pad_y: Optional[float] = None,
    ) -> List[Dict[str, Any]]:
        """Mathematically transform raw YOLO output array into scaled bounding boxes and classification labels."""
        if scale is None:
            scale = min(640 / orig_w, 640 / orig_h)
        if pad_x is None or pad_y is None:
            new_w = int(round(orig_w * scale))
            new_h = int(round(orig_h * scale))
            pad_x = (640 - new_w) / 2.0
            pad_y = (640 - new_h) / 2.0

        predictions: Any
        if isinstance(raw_output, list):
            predictions = raw_output[0]
        else:
            predictions = raw_output

        if hasattr(predictions, "ndim") and predictions.ndim == 3 and predictions.shape[0] == 1:
            predictions = predictions[0]

        predictions = predictions.T

        boxes_xywh: List[List[float]] = []
        confidences: List[float] = []
        class_ids: List[int] = []

        scores = predictions[:, 4:]
        max_conf_idx = np.argmax(scores, axis=1)
        max_conf = scores[np.arange(scores.shape[0]), max_conf_idx]

        mask = max_conf >= conf_threshold
        filtered_preds = predictions[mask]
        filtered_conf = max_conf[mask]
        filtered_ids = max_conf_idx[mask]

        for pred, conf, cls_id in zip(filtered_preds, filtered_conf, filtered_ids):
            cx, cy, w, h = pred[0], pred[1], pred[2], pred[3]
            orig_cx = (cx - pad_x) / scale
            orig_cy = (cy - pad_y) / scale
            orig_w_box = w / scale
            orig_h_box = h / scale

            tl_x = orig_cx - orig_w_box / 2.0
            tl_y = orig_cy - orig_h_box / 2.0
            boxes_xywh.append([float(tl_x), float(tl_y), float(orig_w_box), float(orig_h_box)])
            confidences.append(float(conf))
            class_ids.append(int(cls_id))

        if not boxes_xywh:
            return []

        indices = cv2.dnn.NMSBoxes(boxes_xywh, confidences, conf_threshold, iou_threshold)
        results: List[Dict[str, Any]] = []

        if len(indices) > 0:
            flat_indices: List[int]
            if isinstance(indices, np.ndarray):
                flat_indices = [int(i) for i in indices.flatten()]
            else:
                flat_indices = [int(i[0]) if isinstance(i, (list, np.ndarray)) else int(i) for i in indices]

            for i in flat_indices:
                box = boxes_xywh[i]
                tl_x, tl_y, w_box, h_box = box
                x1 = int(round(tl_x))
                y1 = int(round(tl_y))
                x2 = int(round(tl_x + w_box))
                y2 = int(round(tl_y + h_box))

                x1 = max(0, min(orig_w, x1))
                y1 = max(0, min(orig_h, y1))
                x2 = max(0, min(orig_w, x2))
                y2 = max(0, min(orig_h, y2))

                cls_name = (
                    self.class_names[class_ids[i]]
                    if class_ids[i] < len(self.class_names)
                    else f"class_{class_ids[i]}"
                )
                results.append({
                    "class_name": cls_name,
                    "confidence": round(confidences[i], 4),
                    "bounding_box": {"x1": x1, "y1": y1, "x2": x2, "y2": y2},
                })

        return results

    def predict(self, img: Image.Image, conf_threshold: float = 0.25) -> Dict[str, Any]:
        """Execute complete ONNX detection pipeline on an RGB image and return structured JSON."""
        start_time = time.perf_counter()

        if not self.is_loaded or self.session is None:
            raise RuntimeError("ONNX inference session not initialized. Model must be warm-loaded at boot.")

        assert self.session is not None
        tensor, scale, pad_x, pad_y = self.preprocess(img)
        input_name = self.session.get_inputs()[0].name
        raw_outputs = self.session.run(None, {input_name: tensor})

        orig_w, orig_h = img.size
        detections = self.postprocess(
            raw_outputs,
            orig_w=orig_w,
            orig_h=orig_h,
            conf_threshold=conf_threshold,
            scale=scale,
            pad_x=pad_x,
            pad_y=pad_y,
        )

        duration_ms = (time.perf_counter() - start_time) * 1000.0

        return {
            "status": "success",
            "inference_time_ms": round(duration_ms, 2),
            "summary": {
                "total_detected": len(detections),
                "recyclable": any(d.get("class_name", "").endswith("_good") for d in detections),
            },
            "detections": detections,
        }


# Global singleton instance of the model engine
engine = ModelEngine()
