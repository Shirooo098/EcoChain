"""Session start: QR Submission Reservation and phone OTP, proxied to the backend."""
from fastapi import FastAPI, HTTPException, Request, Response

from kiosk.backend import backend_post
from kiosk.config import Settings
from kiosk.draft_store import DraftStore
from kiosk.routes.guards import local_auth, refuse_if_out_of_service
from kiosk.routes.otp_response import format_kiosk_send_response
from kiosk.sorting import Sorter

PUBLIC_FIELDS = ("reservationId", "authMethod", "rateVersion")


def _open_draft(store: DraftStore, data: dict, default_method: str) -> None:
    # One session per Kiosk: a new reservation closes any other active draft that holds items.
    reservation_id = str(data["reservationId"])
    store.complete_abandoned(except_id=reservation_id)
    store.add(reservation_id, {"reservationId": data["reservationId"], "authMethod": data.get("authMethod", default_method), "rateVersion": data.get("rateVersion"), "rateSnapshot": data.get("rateSnapshot")})


def _require_backend(settings: Settings | None) -> Settings:
    if settings is None:
        raise HTTPException(status_code=503, detail="Kiosk backend is not configured")
    return settings


def register_auth_routes(app: FastAPI, store: DraftStore, sorter: Sorter, settings: Settings | None) -> None:
    @app.post("/reservations/qr")
    async def qr_reservation(payload: dict, request: Request) -> dict:
        local_auth(request)
        refuse_if_out_of_service(sorter)
        response = await backend_post(_require_backend(settings), "/reservations/qr", json={"depositPass": payload.get("depositPass")})
        if response.status_code >= 400:
            raise HTTPException(status_code=response.status_code, detail="Reservation unavailable")
        data = response.json()
        _open_draft(store, data, "qr")
        return {k: data[k] for k in PUBLIC_FIELDS if k in data}

    @app.post("/auth/phone/send", response_model=None)
    async def phone_send(payload: dict, request: Request) -> Response:
        local_auth(request)
        response = await backend_post(_require_backend(settings), "/auth/send-otp", json={"phoneNumber": payload.get("phoneNumber")})
        return format_kiosk_send_response(response)

    @app.post("/auth/phone/verify")
    async def phone_verify(payload: dict, request: Request) -> dict:
        local_auth(request)
        refuse_if_out_of_service(sorter)
        body = {"phoneNumber": payload.get("phoneNumber"), "otp": payload.get("otp", payload.get("code")), "termsAccepted": payload.get("termsAccepted") is True, "termsVersion": payload.get("termsVersion", "")}
        response = await backend_post(_require_backend(settings), "/auth/verify", json=body)
        if response.status_code >= 400:
            raise HTTPException(status_code=401, detail="Invalid verification request")
        data = response.json()
        if data.get("reservationId"):
            _open_draft(store, data, "sms")
        return {k: data[k] for k in PUBLIC_FIELDS if k in data}
