import io
from PIL import Image
from fastapi.testclient import TestClient
import pytest
from main import app

VALID_API_KEY = "test_eco_chain_ml_secret_key"


@pytest.fixture
def client_with_env(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    """Provide TestClient with ML_SERVICE_API_KEY set in environment."""
    monkeypatch.setenv("ML_SERVICE_API_KEY", VALID_API_KEY)
    return TestClient(app)


def test_predict_unauthenticated_missing_header(client_with_env: TestClient) -> None:
    """Requests without X-API-Key header must be rejected immediately with 401."""
    with client_with_env as client:
        response = client.post("/predict")
        assert response.status_code == 401
        assert response.json()["detail"] == "Unauthorized: Missing or invalid X-API-Key"


def test_predict_unauthenticated_invalid_key(client_with_env: TestClient) -> None:
    """Requests with incorrect API keys must be rejected with 401."""
    with client_with_env as client:
        headers = {"X-API-Key": "wrong_key_value"}
        response = client.post("/predict", headers=headers)
        assert response.status_code == 401
        assert response.json()["detail"] == "Unauthorized: Missing or invalid X-API-Key"


def test_predict_malformed_payload(client_with_env: TestClient) -> None:
    """Submitting malformed payloads or non-image files triggers 400 Bad Request."""
    with client_with_env as client:
        headers = {"X-API-Key": VALID_API_KEY}
        files = {"file": ("test.txt", io.BytesIO(b"this is not an image binary"), "text/plain")}
        response = client.post("/predict", headers=headers, files=files)
        assert response.status_code == 400
        assert "Invalid or unreadable image payload" in response.json()["detail"]


def test_predict_valid_image_payload(client_with_env: TestClient) -> None:
    """Submitting a valid authenticated multipart image payload passes validation."""
    with client_with_env as client:
        headers = {"X-API-Key": VALID_API_KEY}
        # Create minimal 10x10 RGB PNG in memory
        img = Image.new("RGB", (10, 10), color="blue")
        img_buffer = io.BytesIO()
        img.save(img_buffer, format="PNG")
        img_buffer.seek(0)

        files = {"file": ("test.png", img_buffer, "image/png")}
        response = client.post("/predict", headers=headers, files=files)
        assert response.status_code == 200
        data = response.json()
        assert data.get("status") in ("success", "received", "ok")
