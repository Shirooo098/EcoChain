import io
from PIL import Image
import pytest
import numpy as np
from fastapi.testclient import TestClient
from main import app
from model_engine import engine

VALID_API_KEY = "test_eco_chain_ml_secret_key"
EXPECTED_CLASSES = [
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


@pytest.fixture
def client_with_env(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    """Provide TestClient with configured API key secret and warm-load model."""
    monkeypatch.setenv("ML_SERVICE_API_KEY", VALID_API_KEY)
    return TestClient(app)


def test_model_engine_class_labels() -> None:
    """Verify that all 12 configured material classification labels are accurately preserved in the engine."""
    assert getattr(engine, "class_names", None) == EXPECTED_CLASSES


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
    assert det["class_name"] == "pet_bottle_good"
    assert abs(det["confidence"] - 0.95) < 1e-4
    assert det["bounding_box"] == {"x1": 220, "y1": 120, "x2": 420, "y2": 520}


def test_predict_end_to_end_structured_output(client_with_env: TestClient) -> None:
    """Verify complete end-to-end prediction route returns standardized structured JSON schema."""
    with client_with_env as client:
        headers = {"X-API-Key": VALID_API_KEY}
        img = Image.new("RGB", (640, 640), color="green")
        img_buffer = io.BytesIO()
        img.save(img_buffer, format="JPEG")
        img_buffer.seek(0)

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

        # Ensure recyclable logic corresponds to detecting good condition materials
        expected_recyclable = any(d.get("class_name", "").endswith("_good") for d in data["detections"])
        assert data["summary"]["recyclable"] == expected_recyclable
        assert data["summary"]["total_detected"] == len(data["detections"])
