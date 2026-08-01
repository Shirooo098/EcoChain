"""
Welcome Screen — First screen the user sees.

Fixes applied vs. original:
  • Card no longer uses pack_propagate(False) — it auto-sizes to its content.
    width is anchored to ~420 px via the button's explicit width instead.
  • Logo glow ring and badge are drawn with tk.Canvas create_oval() for
    perfect circles. CTkFrame corner_radius is unreliable at large radii.
  • Inner frame uses plain pack() (no fill/expand) so the card height
    is driven by children, not a fixed default.
"""
from __future__ import annotations

import math
import tkinter as tk
import tkinter.font as tkfont
import customtkinter as ctk

import theme
from router import Router
from widgets.status_dot import StatusDot


class WelcomeScreen(ctk.CTkFrame):
    """Dark splash screen with the EcoChain branding card."""

    # Glow animation: 30 steps × 100 ms = 3-second full cycle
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
        self._logo_canvas: tk.Canvas | None = None
        self._glow_oval: int | None = None

        # Footer first (side="bottom") so content gets the remaining space
        self._build_footer()
        self._build_content()
        self._animate_glow()

    # ── Layout ────────────────────────────────────────────────────────────────

    def _build_content(self) -> None:
        """Transparent fill area → centered white card that auto-sizes to children."""
        center = ctk.CTkFrame(self, fg_color="transparent", corner_radius=0)
        center.pack(fill="both", expand=True)

        # No pack_propagate(False) — card grows to fit its children.
        # Width is anchored to ≈ 420 px by the button's explicit width below.
        card = ctk.CTkFrame(center, corner_radius=18, fg_color=theme.SURFACE_CARD)
        card.pack(expand=True)

        # Plain pack — no fill/expand — so inner auto-sizes vertically.
        inner = ctk.CTkFrame(card, fg_color="transparent", corner_radius=0)
        inner.pack(padx=56, pady=(44, 40))

        self._build_logo(inner)
        self._build_title(inner)
        self._build_tagline(inner)
        self._build_start_button(inner)

    def _build_logo(self, parent: ctk.CTkFrame) -> None:
        """
        Draw the logo as two overlapping circles on a tk.Canvas.
        Canvas ovals are always geometrically perfect; CTkFrame corner_radius
        clips unevenly at large sizes (e.g. 54 px on a 108 px frame).
        """
        canvas = tk.Canvas(
            parent,
            width=108,
            height=108,
            bg=theme.SURFACE_CARD,   # must match the card background
            highlightthickness=0,
        )
        canvas.pack(pady=(0, 20))

        # Outer glow ring — animated
        self._glow_oval = canvas.create_oval(
            2, 2, 106, 106,
            fill=theme.LOGO_GLOW_DIM,
            outline="",
        )
        # Inner badge circle
        canvas.create_oval(10, 10, 98, 98, fill=theme.LOGO_BG, outline="")

        # Leaf emoji — centred
        try:
            leaf_font = tkfont.Font(family=theme.FONT_FAMILY, size=30)
        except Exception:
            leaf_font = tkfont.Font(size=30)
        canvas.create_text(
            54, 54,
            text="🌿",
            font=leaf_font,
            fill=theme.COLOR_PRIMARY,
        )

        self._logo_canvas = canvas

    def _build_title(self, parent: ctk.CTkFrame) -> None:
        ctk.CTkLabel(
            parent,
            text="EcoChain",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=28, weight="bold"),
            text_color=theme.TEXT_HEADING,
            fg_color="transparent",
        ).pack(pady=(0, 8))

    def _build_tagline(self, parent: ctk.CTkFrame) -> None:
        ctk.CTkLabel(
            parent,
            text="Smart Recycling Kiosk. Turn your everyday\nwaste into valuable Eco Points.",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=13),
            text_color=theme.TEXT_BODY,
            justify="center",
            wraplength=300,
            fg_color="transparent",
        ).pack(pady=(0, 28))

    def _build_start_button(self, parent: ctk.CTkFrame) -> None:
        # width=308 anchors the card to ≈ 420 px  (308 + 56×2 padding = 420)
        ctk.CTkButton(
            parent,
            text="   ▶   Start Session",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=15, weight="bold"),
            fg_color=theme.COLOR_PRIMARY,
            hover_color=theme.COLOR_PRIMARY_HOVER,
            text_color=theme.TEXT_ON_PRIMARY,
            corner_radius=28,
            height=48,
            width=308,
            command=lambda: self.router.navigate_to("connect"),
        ).pack()

    def _build_footer(self) -> None:
        """Full-width footer bar pinned to screen bottom."""
        footer = ctk.CTkFrame(self, fg_color="transparent", corner_radius=0)
        footer.pack(side="bottom", fill="x", padx=28, pady=14)

        # Left: ghost nav links
        links = ctk.CTkFrame(footer, fg_color="transparent", corner_radius=0)
        links.pack(side="left")
        for label in ("Help", "Language", "Privacy"):
            ctk.CTkButton(
                links,
                text=label,
                font=ctk.CTkFont(family=theme.FONT_FAMILY, size=12),
                fg_color="transparent",
                hover_color="#2a2b3a",
                text_color=theme.TEXT_MUTED,
                width=0,
                corner_radius=6,
                height=28,
            ).pack(side="left", padx=(0, 4))

        # Right: status indicator
        status = ctk.CTkFrame(footer, fg_color="transparent", corner_radius=0)
        status.pack(side="right")
        StatusDot(status, size=8).pack(side="left", padx=(0, 7))
        ctk.CTkLabel(
            status,
            text="Kiosk Online & Ready",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=12),
            text_color=theme.TEXT_MUTED,
            fg_color="transparent",
        ).pack(side="left")

    # ── Glow animation ────────────────────────────────────────────────────────

    def _animate_glow(self) -> None:
        """Sine-wave pulse on the outer glow oval (dim ↔ bright green)."""
        if self._logo_canvas is None or self._glow_oval is None:
            return

        def _hex(h: str) -> tuple[int, int, int]:
            return int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)

        dim = _hex(theme.LOGO_GLOW_DIM)
        bright = _hex(theme.LOGO_GLOW_BRIGHT)
        t = 0.5 * (1.0 - math.cos(
            2.0 * math.pi * self._glow_step / self._GLOW_STEPS
        ))
        r = int(dim[0] + (bright[0] - dim[0]) * t)
        g = int(dim[1] + (bright[1] - dim[1]) * t)
        b = int(dim[2] + (bright[2] - dim[2]) * t)

        try:
            self._logo_canvas.itemconfig(
                self._glow_oval,
                fill=f"#{r:02x}{g:02x}{b:02x}",
            )
            self._glow_step = (self._glow_step + 1) % self._GLOW_STEPS
            self.after(self._GLOW_MS, self._animate_glow)
        except Exception:
            # Widget destroyed — stop loop cleanly.
            pass
