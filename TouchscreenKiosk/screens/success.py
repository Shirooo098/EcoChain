"""Success Screen — Account connected confirmation."""
from __future__ import annotations

import tkinter as tk
import tkinter.font as tkfont
# pyrefly: ignore [missing-import]
import customtkinter as ctk

import theme
from router import Router
from widgets.glow_animator import GlowAnimator

_MOCK_USER_NAME = "Jc Mendoza"


class SuccessScreen(ctk.CTkFrame):
    """Dark splash with a centered success card."""

    def __init__(self, master: ctk.CTk, router: Router, **kwargs) -> None:
        super().__init__(master, corner_radius=0, fg_color=theme.BG_DARK, **kwargs)
        self.router = router
        self._build()

    # ── Layout ────────────────────────────────────────────────────────────────

    def _build(self) -> None:
        center = ctk.CTkFrame(self, fg_color="transparent", corner_radius=0)
        center.pack(fill="both", expand=True)

        card = ctk.CTkFrame(center, corner_radius=18, fg_color=theme.SURFACE_CARD)
        card.pack(expand=True)

        inner = ctk.CTkFrame(card, fg_color="transparent", corner_radius=0)
        inner.pack(padx=60, pady=(48, 44))

        self._build_checkmark(inner)

        theme.make_label(
            inner, "Account Connected!", size=26, color=theme.TEXT_HEADING, weight="bold",
        ).pack(pady=(0, 12))

        theme.make_label(
            inner, f"Welcome back,  {_MOCK_USER_NAME}", size=14, color=theme.TEXT_BODY,
        ).pack(pady=(0, 4))

        theme.make_label(
            inner, "You may now begin your recycling session.", size=14, color=theme.TEXT_BODY,
        ).pack(pady=(0, 28))

        self._build_buttons(inner)

    def _build_checkmark(self, parent: ctk.CTkFrame) -> None:
        """glow ring."""
        canvas = tk.Canvas(
            parent, width=100, height=100,
            bg=theme.SURFACE_CARD, highlightthickness=0,
        )
        canvas.pack(pady=(0, 24))

        glow_oval = canvas.create_oval(0, 0, 100, 100, fill=theme.CHECKMARK_GLOW_BG, outline="")
        canvas.create_oval(
            14, 14, 86, 86,
            fill=theme.COLOR_PRIMARY_LIGHT,
            outline=theme.COLOR_PRIMARY,
            width=2,
        )

        try:
            check_font = tkfont.Font(family=theme.FONT_FAMILY, size=28, weight="bold")
        except Exception:
            check_font = tkfont.Font(size=28, weight="bold")
        canvas.create_text(50, 50, text="✓", font=check_font, fill=theme.COLOR_PRIMARY)

        GlowAnimator(
            self, canvas, glow_oval,
            theme.SURFACE_CARD, theme.CHECKMARK_GLOW_BG,
        ).start()

    def _build_buttons(self, parent: ctk.CTkFrame) -> None:
        row = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        row.pack()

        theme.make_primary_button(
            row,
            "Continue to Dashboard",
            command=lambda: self.router.navigate_to("dashboard"),
            width=226,
        ).pack(side="left", padx=(0, 14))

        ctk.CTkButton(
            row,
            text="Cancel",
            font=theme.ctk_font_bold(15),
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
