from fastapi.testclient import TestClient
from main import app


def test_health_endpoint() -> None:
    """Verify that the health check endpoint returns 200 and confirms model loading readiness."""
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"
        assert data["model_loaded"] is True
