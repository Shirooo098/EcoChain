"""Background outbox: resend completed drafts to the backend, quarantining those past the reservation window."""
import asyncio
from datetime import datetime, timezone

from kiosk.backend import backend_post
from kiosk.config import Settings
from kiosk.draft_store import DraftStore

RESERVATION_WINDOW_S = 24 * 60 * 60
RETRY_INTERVAL_S = 30


async def retry_pending(store: DraftStore, settings: Settings) -> None:
    """Retry completed outbox entries and quarantine those past the reservation window."""
    while True:
        for row in store.list():
            if row.get("state") != "pending" or not row.get("completed_at"):
                continue
            try:
                completed_at = datetime.fromisoformat(row["completed_at"].replace("Z", "+00:00")).replace(tzinfo=timezone.utc)
            except (TypeError, ValueError):
                continue
            try:
                if (datetime.now(timezone.utc) - completed_at).total_seconds() >= RESERVATION_WINDOW_S:
                    response = await backend_post(settings, f"/reservations/{row['id']}/quarantine")
                    if response.status_code < 300:
                        store.quarantine(row["id"], "reservation expired before synchronization")
                else:
                    payload = {"reservationId": row["reservation_id"], "items": row["payload"].get("items"), "clientSubmissionId": row["client_submission_id"]}
                    response = await backend_post(settings, "/submissions", json=payload, idempotency_key=row["client_submission_id"])
                    if response.status_code < 300:
                        store.remove(row["id"])
                    elif 400 <= response.status_code < 500:
                        quarantine = await backend_post(settings, f"/reservations/{row['reservation_id']}/quarantine")
                        if quarantine.status_code < 300 or quarantine.status_code == 404:
                            store.quarantine(row["id"], "backend rejected draft")
                        else:
                            store.failed(row["id"], "backend rejected draft")
                    else:
                        store.failed(row["id"], f"backend status {response.status_code}")
            except Exception as exc:
                store.failed(row["id"], str(exc))
        await asyncio.sleep(RETRY_INTERVAL_S)
