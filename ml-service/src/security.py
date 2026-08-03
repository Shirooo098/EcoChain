import os
import secrets
from typing import Optional
from fastapi import Header, HTTPException, status


async def verify_api_key(x_api_key: Optional[str] = Header(None, alias="X-API-Key")) -> str:
    """Validate presence and accuracy of X-API-Key security header against configured secret."""
    secret = os.environ.get("ML_SERVICE_API_KEY")
    if not secret or not x_api_key or not secrets.compare_digest(x_api_key, secret):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized: Missing or invalid X-API-Key",
        )
    return x_api_key
