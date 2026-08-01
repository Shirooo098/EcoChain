"""
EcoChain Kiosk — Backend API Client (Scaffold)

Wraps the EcoChain Express backend REST endpoints.
Currently uses mock data; replace BASE_URL and wire up real calls
once the backend is reachable from the Pi's network.

Backend routes reference (from backend/src/routes/):
  POST /api/auth/sign-in/phone-number   — phone + OTP login
  GET  /api/protected/user/profile      — authenticated user profile
  GET  /api/protected/dashboard         — dashboard data
"""
from __future__ import annotations

import threading
from typing import Callable

# httpx is listed in requirements.txt; import is guarded so the app
# still starts if the package hasn't been installed yet.
try:
    import httpx
    _HTTPX_AVAILABLE = True
except ImportError:
    _HTTPX_AVAILABLE = False

# ── Configuration ─────────────────────────────────────────────────────────────
# Change BASE_URL to the Pi's local backend address, e.g.:
#   BASE_URL = "http://192.168.1.100:3000"
BASE_URL = "http://localhost:3000"

# ── Simple in-memory session state ───────────────────────────────────────────
_session_token: str | None = None


def set_session_token(token: str | None) -> None:
    global _session_token
    _session_token = token


def get_session_token() -> str | None:
    return _session_token


# ── Async helpers (run in background thread so Tkinter stays responsive) ──────

def _run_in_thread(fn: Callable, callback: Callable) -> None:
    """Run *fn* in a daemon thread; call *callback(result, error)* when done."""
    def worker():
        try:
            result = fn()
            callback(result, None)
        except Exception as exc:
            callback(None, exc)

    t = threading.Thread(target=worker, daemon=True)
    t.start()


# ── API methods ───────────────────────────────────────────────────────────────

def login_email(
    email: str,
    password: str,
    on_done: Callable[[dict | None, Exception | None], None],
) -> None:
    """
    Attempt email/password login.
    Calls on_done(user_dict, None) on success or on_done(None, exc) on failure.
    Currently returns mock data — wire up httpx once backend is live.
    """
    def _call():
        if not _HTTPX_AVAILABLE:
            # Mock response while httpx is not installed
            return {"name": "Jc Mendoza", "email": email, "points": 2450}

        with httpx.Client(base_url=BASE_URL, timeout=10) as client:
            resp = client.post(
                "/api/auth/sign-in/email",
                json={"email": email, "password": password},
            )
            resp.raise_for_status()
            data = resp.json()
            set_session_token(data.get("token"))
            return data.get("user")

    _run_in_thread(_call, on_done)


def get_profile(
    on_done: Callable[[dict | None, Exception | None], None],
) -> None:
    """Fetch the authenticated user's profile from /api/protected/user/profile."""
    def _call():
        if not _HTTPX_AVAILABLE or not _session_token:
            return {"name": "Jc Mendoza", "points": 2450, "next_tier": 3000}

        with httpx.Client(base_url=BASE_URL, timeout=10) as client:
            resp = client.get(
                "/api/protected/user/profile",
                headers={"Authorization": f"Bearer {_session_token}"},
            )
            resp.raise_for_status()
            return resp.json().get("user")

    _run_in_thread(_call, on_done)
