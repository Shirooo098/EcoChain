"""Safe retry metadata for the kiosk's SMS proxy."""
import math
import logging
import httpx
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)


def format_kiosk_send_response(response: httpx.Response) -> JSONResponse:
    if response.status_code < 300:
        return JSONResponse(status_code=200, content=response.json())
    if response.status_code != 429:
        # Preserve the existing anti-enumeration response for other failures.
        return JSONResponse(status_code=200, content={"status": True})
    try:
        data = response.json()
    except ValueError:
        logger.warning("OTP throttle response contained invalid JSON")
        data = {}
    if not isinstance(data, dict):
        logger.warning("OTP throttle response was not an object")
        data = {}
    seconds = data.get("retryAfterSeconds")
    if seconds is None:
        minutes = data.get("retryAfterMinutes")
        seconds = minutes * 60 if isinstance(minutes, (int, float)) else None
    valid = isinstance(seconds, (int, float)) and not isinstance(seconds, bool)
    valid = valid and math.isfinite(seconds) and 0 < seconds <= 900
    body = {"code": "OTP_THROTTLE_LIMIT_EXCEEDED", "message": "Too many OTP requests. Please try again later."}
    headers = {}
    if valid:
        seconds = math.ceil(seconds)
        body.update(retryAfterSeconds=seconds, retryAfterMinutes=math.ceil(seconds / 60),
                    message=f"Too many OTP requests. Please try again in {seconds} seconds.")
        headers["Retry-After"] = str(seconds)
    else:
        logger.warning("OTP throttle response omitted valid retry timing")
    return JSONResponse(status_code=429, content=body, headers=headers)
