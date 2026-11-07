"""Loopback POST /sort: validate first, then move hardware, then commit the item."""
import logging
from typing import Callable

from fastapi import FastAPI, HTTPException, Request

from kiosk.config import MATERIAL_TYPES
from kiosk.draft_store import MAX_ITEMS, DraftStore, safe_item
from kiosk.sorting import COMMITTED_OUTCOMES, OutOfService, Sorter, SorterBusy

logger = logging.getLogger(__name__)


def register_sort_routes(app: FastAPI, store: DraftStore, sorter: Sorter, local_auth: Callable[[Request], None]) -> None:
    @app.post("/sort")
    def sort_item(payload: dict, request: Request) -> dict:  # sync: runs in the threadpool, off the event loop
        local_auth(request)
        reservation_id = str(payload.get("reservationId", ""))
        row = store.get(reservation_id) if reservation_id else None
        if row is None:
            raise HTTPException(status_code=404, detail={"reason": "draft_not_found"})
        if row["state"] != "active":
            raise HTTPException(status_code=409, detail={"reason": "draft_closed"})
        item = safe_item({k: payload.get(k) for k in ("materialType", "qualityState", "measuredWeightGrams")})
        if item is None or item.get("materialType") not in MATERIAL_TYPES:
            raise HTTPException(status_code=400, detail={"reason": "invalid_item"})
        if len(row["payload"].get("items", [])) >= MAX_ITEMS:
            raise HTTPException(status_code=409, detail={"reason": "draft_full"})

        def still_active() -> None:  # re-checked under the machine lock /draft/complete also takes
            current = store.get(reservation_id)
            if current is None or current["state"] != "active":
                raise HTTPException(status_code=409, detail={"reason": "draft_closed"})

        def commit(outcome: str) -> list:  # under the same lock, so /draft/complete can't interleave
            current = store.get(reservation_id)
            if current is None or current["state"] != "active":
                # Only the crash backstop closes drafts without the lock; it runs at startup and from idle.
                logger.error("Draft %s closed during a %s sort (%s); item not committed", reservation_id, item["materialType"], outcome)
                raise HTTPException(status_code=409, detail={"reason": "draft_closed"})
            items = current["payload"].get("items", [])
            if outcome in COMMITTED_OUTCOMES:
                items = [*items, item]
                store.replace_payload(reservation_id, current["payload"] | {"items": items})
            return items

        try:
            outcome, items = sorter.sort(item["materialType"], ready=still_active, commit=commit)
        except SorterBusy:
            raise HTTPException(status_code=409, detail={"reason": "busy"}) from None
        except OutOfService:
            raise HTTPException(status_code=503, detail={"reason": "out_of_service"}) from None
        return {"outcome": outcome, "items": items}
