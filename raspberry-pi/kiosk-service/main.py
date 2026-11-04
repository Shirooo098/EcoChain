import asyncio
import logging
import httpx
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Response, Request
from otp_response import format_kiosk_send_response

from camera import CameraCapture, to_rgb_array
from config import Settings, SortingSettings
from detection import ModelEngine
from loadcell import HX711LoadCell, IS_ON_PI
from draft_store import DraftStore
from hcsr04 import HCSR04
from l298n import DcMotor
from pca9685 import PCA9685
from sort_api import register_sort_routes
from sorting import Sorter, SorterBusy

logger = logging.getLogger(__name__)


def create_app(camera: CameraCapture, engine: ModelEngine, load_cell: HX711LoadCell, sorter: Sorter, draft_store: DraftStore | None = None, settings: Settings | None = None) -> FastAPI:
    store = draft_store or DraftStore(":memory:")
    @asynccontextmanager
    async def lifespan(_: FastAPI):
        await asyncio.to_thread(sorter.home)
        for draft_id in store.complete_abandoned():
            logger.warning("Completed abandoned draft %s left active by a previous run", draft_id)
        engine.load_model()
        try:
            camera.start()
        except RuntimeError as exc:
            logger.warning("Camera unavailable at boot: %s", exc)
        retry_task = asyncio.create_task(retry_pending()) if settings is not None else None
        yield
        if retry_task is not None:
            retry_task.cancel()
            try:
                await retry_task
            except asyncio.CancelledError:
                pass
        await asyncio.to_thread(sorter.park)
        camera.release()

    async def retry_pending() -> None:
        """Retry completed outbox entries and quarantine those past the reservation window."""
        if settings is None:
            return
        while True:
            for row in store.list():
                if row.get("state") != "pending" or not row.get("completed_at"):
                    continue
                try:
                    completed_at = datetime.fromisoformat(row["completed_at"].replace("Z", "+00:00")).replace(tzinfo=timezone.utc)
                except (TypeError, ValueError):
                    continue
                headers = {"X-Kiosk-Id": settings.kiosk_id, "Authorization": f"Kiosk {settings.kiosk_api_key}"}
                try:
                    async with httpx.AsyncClient(timeout=10) as client:
                        if (datetime.now(timezone.utc) - completed_at).total_seconds() >= 24 * 60 * 60:
                            response = await client.post(f"{settings.backend_url.rstrip('/')}/api/v1/kiosk/reservations/{row['id']}/quarantine", headers=headers)
                            if response.status_code < 300:
                                store.quarantine(row["id"], "reservation expired before synchronization")
                        else:
                            payload = {"reservationId": row["reservation_id"], "items": row["payload"].get("items"), "clientSubmissionId": row["client_submission_id"]}
                            response = await client.post(f"{settings.backend_url.rstrip('/')}/api/v1/kiosk/submissions", json=payload, headers=headers | {"Idempotency-Key": row["client_submission_id"]})
                            if response.status_code < 300:
                                store.remove(row["id"])
                            elif 400 <= response.status_code < 500:
                                quarantine = await client.post(f"{settings.backend_url.rstrip('/')}/api/v1/kiosk/reservations/{row['reservation_id']}/quarantine", headers=headers)
                                if quarantine.status_code < 300 or quarantine.status_code == 404:
                                    store.quarantine(row["id"], "backend rejected draft")
                                else:
                                    store.failed(row["id"], "backend rejected draft")
                            else:
                                store.failed(row["id"], f"backend status {response.status_code}")
                except Exception as exc:
                    store.failed(row["id"], str(exc))
            await asyncio.sleep(30)

    app = FastAPI(title="EcoLekta Kiosk Service", version="1.0.0", lifespan=lifespan)

    def refuse_if_out_of_service() -> None:
        # A session started now could never sort; send the User to staff instead.
        if sorter.out_of_service:
            raise HTTPException(status_code=503, detail="Kiosk is out of service.")

    def local_auth(request: Request) -> None:
        # Browser code never receives the backend Kiosk credential. Keep this
        # control plane loopback-only; the backend proxy carries the credential.
        if request.client and request.client.host not in {"127.0.0.1", "::1", "testclient"}:
            raise HTTPException(status_code=401, detail="Unauthorized")

    @app.get("/health")
    def health() -> dict:
        return {
            "status": "ok",
            "camera_open": camera.is_open(),
            "model_loaded": engine.session is not None,
            "on_pi": IS_ON_PI,
            "out_of_service": sorter.out_of_service,
        }

    @app.get("/scan/current")
    def scan_current() -> dict:
        """Capture a frame and classify it; polled by the kiosk UI (~200ms)."""
        if sorter.out_of_service:
            raise HTTPException(status_code=503, detail="Kiosk is out of service.")
        if not camera.is_open():
            raise HTTPException(status_code=503, detail="Camera is not available.")
        try:
            frame_bgr = camera.read()
        except RuntimeError as exc:
            raise HTTPException(status_code=503, detail=str(exc))

        detection = engine.predict(to_rgb_array(frame_bgr))
        if detection is None:
            return {"status": "no_detection"}
        return {
            "status": "detected",
            "class_name": detection.class_name,
            "confidence": detection.confidence,
        }

    @app.get("/weight/current")
    def weight_current() -> dict:
        """Read the live load cell value in grams."""
        try:
            grams = load_cell.record(load_cell.read_grams())
        except Exception as exc:
            raise HTTPException(status_code=503, detail=f"Load cell unavailable: {exc}")
        return {
            "status": "success",
            "weight_grams": round(grams, 1),
            "stable": load_cell.is_stable(),
        }

    @app.post("/weight/tare")
    def weight_tare() -> dict:
        offset = load_cell.tare()
        if offset is None:
            return {"status": "skipped", "reason": "tare requires Raspberry Pi hardware"}
        return {"status": "success", "tare_offset": offset}

    @app.post("/reservations/qr")
    async def qr_reservation(payload: dict, request: Request) -> dict:
        local_auth(request)
        refuse_if_out_of_service()
        if settings is None:
            raise HTTPException(status_code=503, detail="Kiosk backend is not configured")
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.post(f"{settings.backend_url.rstrip('/')}/api/v1/kiosk/reservations/qr", json={"depositPass": payload.get("depositPass")}, headers={"X-Kiosk-Id": settings.kiosk_id, "Authorization": f"Kiosk {settings.kiosk_api_key}"})
        if response.status_code >= 400:
            raise HTTPException(status_code=response.status_code, detail="Reservation unavailable")
        data = response.json()
        store.complete_abandoned(except_id=str(data["reservationId"]))
        store.add(str(data["reservationId"]), {"reservationId": data["reservationId"], "authMethod": data.get("authMethod", "qr"), "rateVersion": data.get("rateVersion"), "rateSnapshot": data.get("rateSnapshot")})
        return {k: data[k] for k in ("reservationId", "authMethod", "rateVersion") if k in data}

    @app.post("/auth/phone/send", response_model=None)
    async def phone_send(payload: dict, request: Request) -> Response:
        local_auth(request)
        if settings is None:
            raise HTTPException(status_code=503, detail="Kiosk backend is not configured")
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.post(f"{settings.backend_url.rstrip('/')}/api/v1/kiosk/auth/send-otp", json={"phoneNumber": payload.get("phoneNumber")}, headers={"X-Kiosk-Id": settings.kiosk_id, "Authorization": f"Kiosk {settings.kiosk_api_key}"})
        return format_kiosk_send_response(response)

    @app.post("/auth/phone/verify")
    async def phone_verify(payload: dict, request: Request) -> dict:
        local_auth(request)
        refuse_if_out_of_service()
        if settings is None:
            raise HTTPException(status_code=503, detail="Kiosk backend is not configured")
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.post(f"{settings.backend_url.rstrip('/')}/api/v1/kiosk/auth/verify", json={"phoneNumber": payload.get("phoneNumber"), "otp": payload.get("otp", payload.get("code")), "termsAccepted": payload.get("termsAccepted") is True, "termsVersion": payload.get("termsVersion", "")}, headers={"X-Kiosk-Id": settings.kiosk_id, "Authorization": f"Kiosk {settings.kiosk_api_key}"})
        if response.status_code >= 400:
            raise HTTPException(status_code=401, detail="Invalid verification request")
        data = response.json()
        if data.get("reservationId"):
            store.complete_abandoned(except_id=str(data["reservationId"]))
            store.add(str(data["reservationId"]), {"reservationId": data["reservationId"], "authMethod": data.get("authMethod", "sms"), "rateVersion": data.get("rateVersion"), "rateSnapshot": data.get("rateSnapshot")})
        return {k: data[k] for k in ("reservationId", "authMethod", "rateVersion") if k in data}

    @app.put("/draft/items")
    def draft_items(payload: dict, request: Request) -> dict:
        local_auth(request)
        reservation_id = str(payload.get("reservationId", ""))
        if not reservation_id or not isinstance(payload.get("items"), list):
            raise HTTPException(status_code=400, detail="Invalid draft")
        if not store.get(reservation_id):
            raise HTTPException(status_code=404, detail="Reservation not found")
        current = store.get(reservation_id)
        store.replace_payload(reservation_id, current["payload"] | {"items": payload["items"]})
        return {"status": "active", "reservationId": reservation_id}

    @app.post("/draft/complete")
    async def draft_complete(payload: dict, request: Request) -> dict:
        local_auth(request)
        reservation_id = str(payload.get("reservationId", ""))
        if not reservation_id:
            raise HTTPException(status_code=400, detail="Invalid draft")
        try:
            with sorter.exclusive():  # no sort can start or be mid-commit while this draft closes
                row = store.get(reservation_id)
                if not row:
                    # Already finalized and removed (e.g. by the startup backstop and retry worker).
                    raise HTTPException(status_code=404, detail="Draft not found")
                if not row["payload"].get("items"):
                    raise HTTPException(status_code=400, detail="Draft items are required")
                store.mark_completed(reservation_id)
        except SorterBusy:
            raise HTTPException(status_code=409, detail="An item is still sorting") from None
        if settings is None:
            return {"status": "pending", "reservationId": reservation_id}
        payload = {"reservationId": reservation_id, "items": row["payload"]["items"], "clientSubmissionId": row["client_submission_id"]}
        try:
            async def finalize():
                async with httpx.AsyncClient(timeout=10) as client:
                    return await client.post(f"{settings.backend_url.rstrip('/')}/api/v1/kiosk/submissions", json=payload, headers={"X-Kiosk-Id": settings.kiosk_id, "Authorization": f"Kiosk {settings.kiosk_api_key}", "Idempotency-Key": row["client_submission_id"]})
            response = await finalize()
            if response.status_code < 300:
                store.remove(reservation_id)
                return {"status": "submitted", **{k: response.json()[k] for k in ("submissionId", "submissionPoints", "reference", "balance") if k in response.json()}}
            store.failed(reservation_id, "backend rejected draft")
        except Exception as exc:
            store.failed(reservation_id, str(exc))
        return {"status": "pending", "reservationId": reservation_id}

    @app.get("/draft/status/{reservation_id}")
    def draft_status(reservation_id: str, request: Request) -> dict:
        local_auth(request)
        rows = [row for row in store.list() if row["id"] == reservation_id]
        if not rows:
            raise HTTPException(status_code=404, detail="Draft not found")
        row = rows[0]
        return {"reservationId": reservation_id, "state": row.get("state", "pending"), "attempts": row.get("attempts", 0), "lastError": row.get("last_error")}

    register_sort_routes(app, store, sorter, local_auth)
    return app


def build_sorter(sorting: SortingSettings) -> Sorter:
    """Real drivers; if one fails to open (e.g. servo board unplugged) start Out of Service, not crash-loop."""
    board = sorting.board
    # Motors first: if a later driver fails, homing can still stop them (GPIO keeps its last state).
    opened: dict = {}
    try:
        opened["actuator"] = DcMotor("actuator", *board.actuator_pins)
        opened["belt"] = DcMotor("belt", *board.belt_pins)
        opened["tray"] = HCSR04(*board.tray_pins)
        opened["servos"] = PCA9685(board.i2c_bus, board.pca9685_address)
    except Exception as exc:
        logger.exception("Sorting hardware failed to open")
        return Sorter.unavailable(sorting, f"sorting hardware failed to open: {exc}", **opened)
    return Sorter(sorting, **opened)


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    settings = Settings.from_env()
    sorting = SortingSettings.from_env()
    import uvicorn

    app = create_app(
        camera=CameraCapture(settings.camera_index, settings.frame_width, settings.frame_height),
        engine=ModelEngine(settings.model_path, imgsz=settings.imgsz, conf_threshold=settings.conf_threshold),
        load_cell=HX711LoadCell(
            dout_pin=settings.hx711_dout_pin,
            sck_pin=settings.hx711_sck_pin,
            reference_unit=settings.hx711_reference_unit,
            tare_offset=settings.hx711_tare_offset,
        ),
        sorter=build_sorter(sorting),
        draft_store=DraftStore(settings.draft_db_path),
        settings=settings,
    )
    uvicorn.run(app, host=settings.service_host, port=settings.service_port)


if __name__ == "__main__":
    main()
