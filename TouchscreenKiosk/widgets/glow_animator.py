"""Reusable sine-wave glow animation for tk.Canvas ovals."""
from __future__ import annotations

import math
import tkinter as tk
# pyrefly: ignore [missing-import]
import customtkinter as ctk


def _parse_hex(color: str) -> tuple[int, int, int]:
    """Convert a '#rrggbb' string to an (r, g, b) tuple."""
    return int(color[1:3], 16), int(color[3:5], 16), int(color[5:7], 16)


def _interpolate(start: tuple[int, int, int],
                 end: tuple[int, int, int],
                 blend: float) -> str:
    """Linearly blend two RGB tuples and return a '#rrggbb' string."""
    red = int(start[0] + (end[0] - start[0]) * blend)
    green = int(start[1] + (end[1] - start[1]) * blend)
    blue = int(start[2] + (end[2] - start[2]) * blend)
    return f"#{red:02x}{green:02x}{blue:02x}"


class GlowAnimator:
    """Pulses a canvas oval between two colors on a sine-wave cycle.

    Args:
        owner:      The widget that owns the after() timer (must support .after()).
        canvas:     The tk.Canvas containing the oval.
        oval_id:    The canvas item ID of the oval to animate.
        color_from: Starting hex color (e.g. '#d1fae5').
        color_to:   Ending hex color (e.g. '#6ee7b7').
        steps:      Number of discrete steps per full cycle (default 30).
        interval_ms: Milliseconds between steps (default 100).
    """

    def __init__(
        self,
        owner: ctk.CTkBaseClass,
        canvas: tk.Canvas,
        oval_id: int,
        color_from: str,
        color_to: str,
        steps: int = 30,
        interval_ms: int = 100,
    ) -> None:
        self._owner = owner
        self._canvas = canvas
        self._oval_id = oval_id
        self._start_rgb = _parse_hex(color_from)
        self._end_rgb = _parse_hex(color_to)
        self._steps = steps
        self._interval_ms = interval_ms
        self._step = 0

    def start(self) -> None:
        """Begin the animation loop."""
        self._tick()

    def _tick(self) -> None:
        blend = 0.5 * (1.0 - math.cos(2.0 * math.pi * self._step / self._steps))
        color = _interpolate(self._start_rgb, self._end_rgb, blend)

        try:
            self._canvas.itemconfig(self._oval_id, fill=color)
            self._step = (self._step + 1) % self._steps
            self._owner.after(self._interval_ms, self._tick)
        except Exception:
            pass  # Widget destroyed — stop cleanly.
