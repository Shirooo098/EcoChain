"""
Success Screen — Account connected confirmation.

Fixes applied vs. original:
  • Card no longer uses pack_propagate(False) — auto-sizes to content.
    Width anchored to ≈ 480 px via button widths.
  • Checkmark glow ring and circle drawn with tk.Canvas create_oval()
    for perfect circles (same fix as welcome.py logo).
  • Inner frame uses plain pack() so card height is driven by children.
"""
from __future__ import annotations

import math
import tkinter as tk
import tkinter.font as tkfont
import customtkinter as ctk

import theme
from router import Router

# Hardcoded until database integration (mirrors success.ts)
_MOCK_USER_NAME = "Jc Mendoza"


class SuccessScreen(ctk.CTkFrame):
    """Dark splash with a centered success card."""

    _GLOW_STEPS = 30
    _GLOW_MS = 100

    def __init__(self, master: ctk.CTk, router: Router, **kwargs) -> None:
        super().__init__(
            master,
            corner_radius=0,
            fg_color=theme.BG_DARK,
            **kwargs,
        )
        self.router = router
        self._glow_step = 0
        self._check_canvas: tk.Canvas | None = None
        self._glow_oval: int | None = None

        self._build()
        self._animate_glow()

    # ── Layout ────────────────────────────────────────────────────────────────

    def _build(self) -> None:
        center = ctk.CTkFrame(self, fg_color="transparent", corner_radius=0)
        center.pack(fill="both", expand=True)

        # No pack_propagate(False) — card auto-sizes to children.
        card = ctk.CTkFrame(center, corner_radius=18, fg_color=theme.SURFACE_CARD)
        card.pack(expand=True)

        # Plain pack — no fill/expand — so card height is driven by children.
        inner = ctk.CTkFrame(card, fg_color="transparent", corner_radius=0)
        inner.pack(padx=60, pady=(48, 44))

        self._build_checkmark(inner)
        self._build_heading(inner)
        self._build_text(inner)
        self._build_buttons(inner)

    def _build_checkmark(self, parent: ctk.CTkFrame) -> None:
        """
        Draw glow ring + bordered check circle as tk.Canvas ovals.
        Avoids the CTkFrame corner_radius clipping issue.
        """
        canvas = tk.Canvas(
            parent,
            width=100,
            height=100,
            bg=theme.SURFACE_CARD,
            highlightthickness=0,
        )
        canvas.pack(pady=(0, 24))

        # Outer glow ring — animated
        self._glow_oval = canvas.create_oval(
            0, 0, 100, 100,
            fill=theme.CHECKMARK_GLOW_BG,
            outline="",
        )
        # Teal-bordered inner circle
        canvas.create_oval(
            14, 14, 86, 86,
            fill=theme.COLOR_PRIMARY_LIGHT,
            outline=theme.COLOR_PRIMARY,
            width=2,
        )
        # Checkmark character — centred
        try:
            check_font = tkfont.Font(family=theme.FONT_FAMILY, size=28, weight="bold")
        except Exception:
            check_font = tkfont.Font(size=28, weight="bold")
        canvas.create_text(
            50, 50,
            text="✓",
            font=check_font,
            fill=theme.COLOR_PRIMARY,
        )

        self._check_canvas = canvas

    def _build_heading(self, parent: ctk.CTkFrame) -> None:
        ctk.CTkLabel(
            parent,
            text="Account Connected!",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=26, weight="bold"),
            text_color=theme.TEXT_HEADING,
            fg_color="transparent",
        ).pack(pady=(0, 12))

    def _build_text(self, parent: ctk.CTkFrame) -> None:
        ctk.CTkLabel(
            parent,
            text=f"Welcome back,  {_MOCK_USER_NAME}",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=14),
            text_color=theme.TEXT_BODY,
            fg_color="transparent",
        ).pack(pady=(0, 4))

        ctk.CTkLabel(
            parent,
            text="You may now begin your recycling session.",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=14),
            text_color=theme.TEXT_BODY,
            fg_color="transparent",
        ).pack(pady=(0, 28))

    def _build_buttons(self, parent: ctk.CTkFrame) -> None:
        # Row width ≈ 226 + 14 gap + 120 = 360 px
        # Card width ≈ 360 + 60×2 = 480 px  (matches original CSS width)
        row = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        row.pack()

        ctk.CTkButton(
            row,
            text="Continue to Dashboard",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=15, weight="bold"),
            fg_color=theme.COLOR_PRIMARY,
            hover_color=theme.COLOR_PRIMARY_HOVER,
            text_color=theme.TEXT_ON_PRIMARY,
            corner_radius=28,
            height=48,
            width=226,
            command=lambda: self.router.navigate_to("dashboard"),
        ).pack(side="left", padx=(0, 14))

        ctk.CTkButton(
            row,
            text="Cancel",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=15, weight="bold"),
            fg_color="transparent",
            hover_color="#f0f0f0",
            text_color=theme.TEXT_BODY,
            border_width=1,
            border_color=theme.COLOR_INPUT_BORDER,
            corner_radius=28,
            height=48,
            width=120,
            command=lambda: self.router.navigate_to("welcome"),
        ).pack(side="left")

    # ── Glow animation ────────────────────────────────────────────────────────

    def _animate_glow(self) -> None:
        """Sine-wave pulse on the glow oval (card white ↔ CHECKMARK_GLOW_BG)."""
        if self._check_canvas is None or self._glow_oval is None:
            return

        def _hex(h: str) -> tuple[int, int, int]:
            return int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)

        start = _hex(theme.SURFACE_CARD)
        end = _hex(theme.CHECKMARK_GLOW_BG)
        t = 0.5 * (1.0 - math.cos(
            2.0 * math.pi * self._glow_step / self._GLOW_STEPS
        ))
        r = int(start[0] + (end[0] - start[0]) * t)
        g = int(start[1] + (end[1] - start[1]) * t)
        b = int(start[2] + (end[2] - start[2]) * t)

        try:
            self._check_canvas.itemconfig(
                self._glow_oval,
                fill=f"#{r:02x}{g:02x}{b:02x}",
            )
            self._glow_step = (self._glow_step + 1) % self._GLOW_STEPS
            self.after(self._GLOW_MS, self._animate_glow)
        except Exception:
            pass
