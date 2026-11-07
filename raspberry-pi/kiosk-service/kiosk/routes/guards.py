"""Request guards shared by the kiosk routes."""
from fastapi import HTTPException, Request

from kiosk.sorting import Sorter


def local_auth(request: Request) -> None:
    # Browser code never receives the backend Kiosk credential. Keep this
    # control plane loopback-only; the backend proxy carries the credential.
    if request.client and request.client.host not in {"127.0.0.1", "::1", "testclient"}:
        raise HTTPException(status_code=401, detail="Unauthorized")


def refuse_if_out_of_service(sorter: Sorter) -> None:
    # A session started now could never sort; send the User to staff instead.
    if sorter.out_of_service:
        raise HTTPException(status_code=503, detail="Kiosk is out of service.")
