"""Loopback POST /sort: validate first, then move hardware, then commit the item."""
import logging
from typing import Callable

from fastapi import FastAPI, HTTPException, Request

from config import MATERIAL_TYPES
from draft_store import MAX_ITEMS, DraftStore, _safe_item
from sorting import COMMITTED_OUTCOMES, OutOfService, Sorter, SorterBusy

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
        item = _safe_item({k: payload.get(k) for k in ("materialType", "qualityState", "measuredWeightGrams")})
        if item is None or item.get("materialType") not in MATERIAL_TYPES:
            raise HTTPException(status_code=400, detail={"reason": "invalid_item"})
        if len(row["payload"].get("items", [])) >= MAX_ITEMS:
            raise HTTPException(status_code=409, detail={"reason": "draft_full"})

        def still_active() -> None:  # re-checked under the machine lock /draft/complete also takes
            current = store.get(reservation_id)
            if current is None or current["state"] != "active":
                raise HTTPException(status_code=409, detail={"reason": "draft_closed"})

        try:
            outcome = sorter.sort(item["materialType"], ready=still_active)
        except SorterBusy:
            raise HTTPException(status_code=409, detail={"reason": "busy"}) from None
        except OutOfService:
            raise HTTPException(status_code=503, detail={"reason": "out_of_service"}) from None
        current = store.get(reservation_id)
        if current is None or current["state"] != "active":
            # Should be unreachable: /draft/complete refuses while sorting and sessions start only from idle.
            logger.error("Draft %s closed during a %s sort (%s); item not committed", reservation_id, item["materialType"], outcome)
            raise HTTPException(status_code=409, detail={"reason": "draft_closed"})
        items = current["payload"].get("items", [])
        if outcome in COMMITTED_OUTCOMES:
            items = [*items, item]
            store.replace_payload(reservation_id, current["payload"] | {"items": items})
        return {"outcome": outcome, "items": items}
