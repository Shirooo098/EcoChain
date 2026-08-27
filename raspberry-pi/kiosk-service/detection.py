import logging
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any, List, Optional, Tuple

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class DetectionResult:
    class_name: str
    confidence: float


@dataclass(frozen=True)
class LetterboxTransform:
    scale: float
    new_w: int
    new_h: int
    pad_x: float
    pad_y: float

    @classmethod
    def compute(cls, orig_w: int, orig_h: int, target_size: int) -> "LetterboxTransform":
        scale = min(target_size / orig_w, target_size / orig_h)
        new_w = round(orig_w * scale)
        new_h = round(orig_h * scale)
        pad_x = (target_size - new_w) / 2.0
        pad_y = (target_size - new_h) / 2.0
        return cls(scale=scale, new_w=new_w, new_h=new_h, pad_x=pad_x, pad_y=pad_y)


class ModelEngine:
    """Runs the YOLO11n INT8 ONNX model on the Pi's ARM CPU.

    Mirrors the ml-service ModelEngine pipeline (letterbox -> ONNX session ->
    NMS postprocess) but is self-contained for edge deployment.
    """

    def __init__(self, model_path: str, imgsz: int = 320, conf_threshold: float = 0.25) -> None:
        self.model_path = model_path
        self.imgsz = imgsz
        self.conf_threshold = conf_threshold
        self.session: Optional[ort.InferenceSession] = None

    def load_model(self) -> None:
        path = Path(self.model_path)
        logger.info("Loading ONNX runtime session from %s", path)
        self.session = ort.InferenceSession(str(path), providers=["CPUExecutionProvider"])
        logger.info("ONNX runtime model successfully loaded into memory.")

    def preprocess(self, img: Image.Image) -> Tuple[Any, LetterboxTransform]:
        transform = LetterboxTransform.compute(img.size[0], img.size[1], self.imgsz)
        resized = img.resize((transform.new_w, transform.new_h), Image.Resampling.BILINEAR)
        padded = Image.new("RGB", (self.imgsz, self.imgsz), (114, 114, 114))
        padded.paste(resized, (int(transform.pad_x), int(transform.pad_y)))
        img_data = np.array(padded, dtype=np.float32) / 255.0
        tensor = np.expand_dims(img_data.transpose(2, 0, 1), axis=0)
        return tensor, transform

    def postprocess(self, raw_output: Any) -> List[DetectionResult]:
        predictions = raw_output[0] if isinstance(raw_output, list) else raw_output
        if hasattr(predictions, "ndim") and predictions.ndim == 3 and predictions.shape[0] == 1:
            predictions = predictions[0]
        predictions = predictions.T

        scores = predictions[:, 4:]
        max_conf_idx = np.argmax(scores, axis=1)
        max_conf = scores[np.arange(scores.shape[0]), max_conf_idx]

        mask = max_conf >= self.conf_threshold
        filtered_preds = predictions[mask]
        filtered_conf = max_conf[mask]
        filtered_ids = max_conf_idx[mask]

        boxes_xywh: List[List[float]] = []
        confidences: List[float] = []
        for pred, conf in zip(filtered_preds, filtered_conf):
            cx, cy, w, h = pred[0], pred[1], pred[2], pred[3]
            boxes_xywh.append([float(cx), float(cy), float(w), float(h)])
            confidences.append(float(conf))

        if not boxes_xywh:
            return []

        indices = cv2.dnn.NMSBoxes(boxes_xywh, confidences, self.conf_threshold, 0.45)
        if len(indices) == 0:
            return []
        flat_indices = [int(i[0]) if hasattr(i, "__len__") else int(i) for i in np.array(indices)]

        results: List[DetectionResult] = []
        for i in flat_indices:
            cls_id = int(filtered_ids[i])
            results.append(
                DetectionResult(
                    class_name=self.class_names(cls_id),
                    confidence=round(confidences[i], 4),
                )
            )
        return results

    @staticmethod
    def class_names(class_id: int) -> str:
        names = [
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
        return names[class_id] if 0 <= class_id < len(names) else f"class_{class_id}"

    def predict(self, frame_rgb_array: Any) -> Optional[DetectionResult]:
        """Run detection on an RGB numpy frame; returns the highest-confidence hit."""
        if self.session is None:
            raise RuntimeError("ONNX inference session not initialized. Model must be warm-loaded at boot.")

        img = Image.fromarray(frame_rgb_array)
        start_time = time.perf_counter()
        tensor, _ = self.preprocess(img)
        input_name = self.session.get_inputs()[0].name
        raw_outputs = self.session.run(None, {input_name: tensor})
        detections = self.postprocess(raw_outputs)
        duration_ms = (time.perf_counter() - start_time) * 1000.0
        logger.debug("Inference finished in %.2f ms (%d detections)", duration_ms, len(detections))

        if not detections:
            return None
        return max(detections, key=lambda d: d.confidence)
