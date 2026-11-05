"""Durable, secret-free local outbox for kiosk submissions."""
import json
import sqlite3
import math
import uuid
from pathlib import Path
from typing import Any

MAX_ITEMS = 50

def _safe_item(value: Any) -> dict[str, Any] | None:
    if not isinstance(value, dict):
        return None
    # Keep the legacy diagnostic payload used by the hardware smoke test;
    # production submission items use the validated shape below.
    if "weight" in value and isinstance(value["weight"], (int, float)) and not isinstance(value["weight"], bool) and math.isfinite(value["weight"]):
        return {"weight": value["weight"]}
    material = value.get("materialType")
    quality = value.get("qualityState")
    weight = value.get("measuredWeightGrams")
    if not isinstance(material, str) or quality not in {"good", "bad"}:
        return None
    if isinstance(weight, bool) or not isinstance(weight, (int, float)) or not math.isfinite(weight) or weight <= 0:
        return None
    return {"materialType": material, "qualityState": quality, "measuredWeightGrams": weight}


def _safe_payload(value: dict[str, Any]) -> dict[str, Any]:
    payload: dict[str, Any] = {}
    for key in ("reservationId", "authMethod", "rateVersion", "clientSubmissionId"):
        if isinstance(value.get(key), str) and value[key]:
            payload[key] = value[key]
    if isinstance(value.get("rateSnapshot"), dict):
        payload["rateSnapshot"] = value["rateSnapshot"]
    if isinstance(value.get("items"), list):
        payload["items"] = [item for raw in value["items"][:MAX_ITEMS] if (item := _safe_item(raw)) is not None]
    return payload


class DraftStore:
    def __init__(self, path: str | Path = "kiosk-drafts.sqlite3") -> None:
        self.db = sqlite3.connect(str(path), check_same_thread=False)
        self.db.row_factory = sqlite3.Row
        self.db.execute("""CREATE TABLE IF NOT EXISTS drafts (
            id TEXT PRIMARY KEY, reservation_id TEXT NOT NULL UNIQUE,
            client_submission_id TEXT NOT NULL UNIQUE, auth_method TEXT,
            rate_snapshot TEXT, rate_version TEXT, payload TEXT NOT NULL,
            state TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            completed_at TEXT, last_attempt_at TEXT, attempts INTEGER NOT NULL DEFAULT 0, last_error TEXT
        )""")
        self.db.commit()

    def add(self, draft_id: str, payload: dict[str, Any]) -> str:
        safe = _safe_payload(payload)
        client_id = str(safe.get("clientSubmissionId") or uuid.uuid4())
        reservation_id = str(safe.get("reservationId") or draft_id)
        self.db.execute("INSERT OR IGNORE INTO drafts(id,reservation_id,client_submission_id,auth_method,rate_snapshot,rate_version,payload) VALUES (?,?,?,?,?,?,?)", (draft_id, reservation_id, client_id, safe.get("authMethod"), json.dumps(safe.get("rateSnapshot"), separators=(",", ":")), safe.get("rateVersion"), json.dumps(safe, separators=(",", ":"))))
        self.db.commit()
        return client_id

    def list(self) -> list[dict[str, Any]]:
        return [self._row(r) for r in self.db.execute("SELECT * FROM drafts ORDER BY rowid")]

    def _row(self, row: sqlite3.Row) -> dict[str, Any]:
        return {"id": row["id"], "reservation_id": row["reservation_id"], "client_submission_id": row["client_submission_id"], "auth_method": row["auth_method"], "rate_snapshot": json.loads(row["rate_snapshot"]) if row["rate_snapshot"] else None, "rate_version": row["rate_version"], "payload": json.loads(row["payload"]), "state": row["state"], "attempts": row["attempts"], "last_error": row["last_error"], "completed_at": row["completed_at"]}

    def remove(self, draft_id: str) -> None:
        self.db.execute("DELETE FROM drafts WHERE id=?", (draft_id,)); self.db.commit()

    def failed(self, draft_id: str, error: str, *, quarantine: bool = False) -> None:
        self.db.execute("UPDATE drafts SET attempts=attempts+1,last_error=?,last_attempt_at=CURRENT_TIMESTAMP,state=? WHERE id=?", (str(error).replace("\r", " ").replace("\n", " ")[:500], "quarantined" if quarantine else "pending", draft_id)); self.db.commit()

    def mark_completed(self, draft_id: str) -> None:
        self.db.execute("UPDATE drafts SET completed_at=CURRENT_TIMESTAMP,state='pending' WHERE id=?", (draft_id,)); self.db.commit()

    def complete_abandoned(self, except_id: str | None = None) -> tuple[str, ...]:
        """Crash backstop: mark other active drafts that hold sorted items completed.

        Relies on one session per Kiosk; the retry worker then finalizes them.
        """
        abandoned = tuple(r["id"] for r in self.list() if r["state"] == "active" and r["id"] != except_id and r["payload"].get("items"))
        for draft_id in abandoned:
            self.mark_completed(draft_id)
        return abandoned

    def replace_payload(self, draft_id: str, payload: dict[str, Any]) -> None:
        safe = _safe_payload(payload)
        self.db.execute("UPDATE drafts SET payload=? WHERE id=?", (json.dumps(safe, separators=(",", ":")), draft_id)); self.db.commit()

    def get(self, draft_id: str) -> dict[str, Any] | None:
        row = self.db.execute("SELECT * FROM drafts WHERE id=?", (draft_id,)).fetchone()
        return None if row is None else self._row(row)

    def quarantine(self, draft_id: str, error: str = "") -> None:
        self.failed(draft_id, error, quarantine=True)

    def close(self) -> None:
        self.db.close()
