"""Submission Draft routes: save items, complete (finalize with the backend) and check status."""
from fastapi import FastAPI, HTTPException, Request

from kiosk.backend import backend_post
from kiosk.config import Settings
from kiosk.draft_store import DraftStore
from kiosk.routes.guards import local_auth
from kiosk.sorting import Sorter, SorterBusy


def register_draft_routes(app: FastAPI, store: DraftStore, sorter: Sorter, settings: Settings | None) -> None:
    @app.put("/draft/items")
    def draft_items(payload: dict, request: Request) -> dict:
        local_auth(request)
        reservation_id = str(payload.get("reservationId", ""))
        if not reservation_id or not isinstance(payload.get("items"), list):
            raise HTTPException(status_code=400, detail="Invalid draft")
        current = store.get(reservation_id)
        if not current:
            raise HTTPException(status_code=404, detail="Reservation not found")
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
        submission = {"reservationId": reservation_id, "items": row["payload"]["items"], "clientSubmissionId": row["client_submission_id"]}
        try:
            response = await backend_post(settings, "/submissions", json=submission, idempotency_key=row["client_submission_id"])
            if response.status_code < 300:
                store.remove(reservation_id)
                data = response.json()
                return {"status": "submitted", **{k: data[k] for k in ("submissionId", "submissionPoints", "reference", "balance") if k in data}}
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
