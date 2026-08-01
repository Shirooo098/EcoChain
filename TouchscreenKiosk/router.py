"""
EcoChain Kiosk — Screen Router
Python equivalent of router.ts.
Manages screen transitions by destroying the current CTkFrame and
instantiating the next one, mirroring the single-div replacement pattern.
"""
from __future__ import annotations

import customtkinter as ctk


class Router:
    """
    Minimal screen manager.

    Screens are CTkFrame subclasses registered by name.
    navigate_to() tears down the current screen and mounts the new one.
    """

    def __init__(self, window: ctk.CTk) -> None:
        self._window = window
        self._screens: dict[str, type[ctk.CTkFrame]] = {}
        self._current: ctk.CTkFrame | None = None

    def register(self, name: str, screen_class: type[ctk.CTkFrame]) -> None:
        """Register a screen class under a route name."""
        self._screens[name] = screen_class

    def navigate_to(self, name: str, **kwargs) -> None:
        """
        Destroy the active screen and mount the named one.
        Extra kwargs are forwarded to the screen constructor.
        """
        if name not in self._screens:
            raise ValueError(f"Unknown screen: {name!r}. "
                             f"Registered: {list(self._screens)}")

        if self._current is not None:
            self._current.destroy()
            self._current = None

        screen_cls = self._screens[name]
        self._current = screen_cls(self._window, router=self, **kwargs)
        self._current.pack(fill="both", expand=True)
