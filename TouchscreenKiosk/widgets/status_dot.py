"""
Pulsing online status dot widget.
Used in: Welcome screen footer, Dashboard top bar.
Mirrors the CSS .status-online animation (status-blink keyframe, 2.5 s cycle).
"""
from __future__ import annotations

import customtkinter as ctk
import theme


class StatusDot(ctk.CTkFrame):
    """
    A small circular dot (default 8×8 px) that blinks green to signal
    the kiosk is online. Pass size=6 for the compact dashboard variant.
    """

    # Full blink cycle: ON for 1250 ms, OFF for 1250 ms = 2.5 s total.
    _BLINK_MS = 1250

    def __init__(
        self,
        master: ctk.CTkBaseClass,
        size: int = 8,
        **kwargs,
    ) -> None:
        radius = size // 2
        super().__init__(
            master,
            width=size,
            height=size,
            corner_radius=radius,
            fg_color=theme.COLOR_ONLINE,
            **kwargs,
        )
        self.pack_propagate(False)
        self._on = True
        self._tick()

    def _tick(self) -> None:
        try:
            self.configure(
                fg_color=theme.COLOR_ONLINE if self._on else theme.COLOR_ONLINE_DIM
            )
            self._on = not self._on
            self.after(self._BLINK_MS, self._tick)
        except Exception:
            # Widget was destroyed — stop the animation loop silently.
            pass
