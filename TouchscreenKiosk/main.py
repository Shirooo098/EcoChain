"""
EcoChain Touchscreen Kiosk — Entry Point
Python GUI replacement for the TypeScript/Vite SPA.

Deployment targets:
  • Development (Windows/Linux desktop): python main.py
  • Raspberry Pi 5 kiosk:                bash run.sh  (sets KIOSK_FULLSCREEN=1)
"""
from __future__ import annotations

import os
import customtkinter as ctk

import theme
from router import Router
from screens.welcome import WelcomeScreen
from screens.connect import ConnectScreen
from screens.success import SuccessScreen
from screens.dashboard import DashboardScreen


def main() -> None:
    # Disable CTk's automatic dark/light detection — we control all colors manually.
    ctk.set_appearance_mode("light")
    ctk.set_default_color_theme("green")

    window = ctk.CTk()
    window.title("EcoChain Kiosk")
    window.geometry(f"{theme.KIOSK_WIDTH}x{theme.KIOSK_HEIGHT}")
    window.resizable(False, False)
    window.configure(fg_color=theme.BG_DARK)

    # ── Raspberry Pi / Production kiosk mode ──────────────────────────────────
    # Activated by run.sh via the KIOSK_FULLSCREEN environment variable.
    if os.environ.get("KIOSK_FULLSCREEN") == "1":
        window.attributes("-fullscreen", True)
        window.config(cursor="none")
    # ─────────────────────────────────────────────────────────────────────────

    router = Router(window)
    router.register("welcome", WelcomeScreen)
    router.register("connect", ConnectScreen)
    router.register("success", SuccessScreen)
    router.register("dashboard", DashboardScreen)

    router.navigate_to("welcome")
    window.mainloop()


if __name__ == "__main__":
    main()
