import io
from unittest.mock import patch
from PIL import Image
import pytest
import numpy as np
from fastapi.testclient import TestClient
from domain import BoundingBox, RECYCLABLE_CLASSES
from main import app
from model_engine import engine

VALID_API_KEY = "test_eco_chain_ml_secret_key"


@pytest.fixture
def client_with_env(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    """Provide TestClient with configured API key secret and warm-load model."""
    monkeypatch.setenv("ML_SERVICE_API_KEY", VALID_API_KEY)
    return TestClient(app)


def test_model_engine_class_labels() -> None:
    """Verify that all 12 configured material classification labels are accurately preserved in the engine."""
    assert getattr(engine, "class_names", None) == RECYCLABLE_CLASSES


def test_post_processing_bounding_box_extraction() -> None:
    """Verify mathematical transformation of raw YOLO output arrays to scaled bounding boxes and labels."""
    # Simulate a tensor of shape (1, 16, 8400) where channel 0-3 are cx, cy, w, h and 4-15 are class confidences.
    raw_output = np.zeros((1, 16, 8400), dtype=np.float32)

    # Place a detection for index 7 ('pet_bottle_good') at prediction column 0
    # In 640x640 space: cx=320, cy=320, w=200, h=400 -> x1=220, y1=120, x2=420, y2=520
    raw_output[0, 0, 0] = 320.0
    raw_output[0, 1, 0] = 320.0
    raw_output[0, 2, 0] = 200.0
    raw_output[0, 3, 0] = 400.0
    raw_output[0, 4 + 7, 0] = 0.95  # Confidence 0.95 for pet_bottle_good

    # Original image dimensions 640x640 (scale=1.0, no padding)
    detections = engine.postprocess(raw_output, orig_w=640, orig_h=640, conf_threshold=0.25)
    assert len(detections) == 1
    det = detections[0]
    assert det.class_name == "pet_bottle_good"
    assert abs(det.confidence - 0.95) < 1e-4
    assert det.bounding_box == BoundingBox(x1=220, y1=120, x2=420, y2=520)


def test_predict_end_to_end_structured_output(client_with_env: TestClient) -> None:
    """Verify complete end-to-end prediction route extracts accurate bounding boxes and conforms to JSON schema."""
    with client_with_env as client:
        headers = {"X-API-Key": VALID_API_KEY}
        img = Image.new("RGB", (640, 640), color="green")
        img_buffer = io.BytesIO()
        img.save(img_buffer, format="JPEG")
        img_buffer.seek(0)

        # Simulate ONNX raw tensor representing detections of pet_bottle_good and aluminum_can_bad
        mock_output = np.zeros((1, 16, 8400), dtype=np.float32)
        # Detection 1: pet_bottle_good (idx 7), cx=320, cy=320, w=200, h=400 -> bbox [220, 120, 420, 520]
        mock_output[0, 0, 0] = 320.0
        mock_output[0, 1, 0] = 320.0
        mock_output[0, 2, 0] = 200.0
        mock_output[0, 3, 0] = 400.0
        mock_output[0, 4 + 7, 0] = 0.94

        # Detection 2: aluminum_can_bad (idx 0), cx=100, cy=100, w=50, h=50 -> bbox [75, 75, 125, 125]
        mock_output[0, 0, 1] = 100.0
        mock_output[0, 1, 1] = 100.0
        mock_output[0, 2, 1] = 50.0
        mock_output[0, 3, 1] = 50.0
        mock_output[0, 4 + 0, 1] = 0.88

        assert engine.session is not None
        with patch.object(engine.session, "run", return_value=[mock_output]):
            files = {"file": ("test_photo.jpg", img_buffer, "image/jpeg")}
            response = client.post("/predict", headers=headers, files=files)

        assert response.status_code == 200
        data = response.json()

        # Validate structured JSON schema conformance
        assert data.get("status") == "success"
        assert "inference_time_ms" in data
        assert isinstance(data["inference_time_ms"], (float, int))
        assert "summary" in data
        assert "total_detected" in data["summary"]
        assert "recyclable" in data["summary"]
        assert isinstance(data["summary"]["total_detected"], int)
        assert isinstance(data["summary"]["recyclable"], bool)
        assert "detections" in data
        assert isinstance(data["detections"], list)

        # Validate extracted bounding box coordinates and classification labels
        assert len(data["detections"]) == 2
        det1 = data["detections"][0]
        assert det1["class_name"] == "pet_bottle_good"
        assert det1["bounding_box"] == {"x1": 220, "y1": 120, "x2": 420, "y2": 520}

        det2 = data["detections"][1]
        assert det2["class_name"] == "aluminum_can_bad"
        assert det2["bounding_box"] == {"x1": 75, "y1": 75, "x2": 125, "y2": 125}

        assert data["summary"]["recyclable"] is True
        assert data["summary"]["total_detected"] == len(data["detections"])


def test_predict_bad_condition_is_recyclable(client_with_env: TestClient) -> None:
    """Ensure that recognized materials in damaged or bad condition are accurately reported as recyclable."""
    with client_with_env as client:
        headers = {"X-API-Key": VALID_API_KEY}
        img = Image.new("RGB", (640, 640), color="blue")
        img_buffer = io.BytesIO()
        img.save(img_buffer, format="JPEG")
        img_buffer.seek(0)

        mock_output = np.zeros((1, 16, 8400), dtype=np.float32)
        mock_output[0, 0, 0] = 320.0
        mock_output[0, 1, 0] = 320.0
        mock_output[0, 2, 0] = 200.0
        mock_output[0, 3, 0] = 200.0
        mock_output[0, 4 + 2, 0] = 0.90  # hdpe_bad

        assert engine.session is not None
        with patch.object(engine.session, "run", return_value=[mock_output]):
            files = {"file": ("crushed_hdpe.jpg", img_buffer, "image/jpeg")}
            response = client.post("/predict", headers=headers, files=files)

        assert response.status_code == 200
        data = response.json()
        assert len(data["detections"]) == 1
        assert data["detections"][0]["class_name"] == "hdpe_bad"
        assert data["summary"]["recyclable"] is True

