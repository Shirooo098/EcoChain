"""Kiosk-credentialed calls to the EcoLekta backend; the credential never reaches browser code."""
import httpx

from kiosk.config import Settings


async def backend_post(settings: Settings, path: str, json: dict | None = None, idempotency_key: str | None = None) -> httpx.Response:
    """POST to /api/v1/kiosk{path} with the Kiosk credential headers."""
    headers = {"X-Kiosk-Id": settings.kiosk_id, "Authorization": f"Kiosk {settings.kiosk_api_key}"}
    if idempotency_key:
        headers["Idempotency-Key"] = idempotency_key
    async with httpx.AsyncClient(timeout=10) as client:
        return await client.post(f"{settings.backend_url.rstrip('/')}/api/v1/kiosk{path}", json=json, headers=headers)
