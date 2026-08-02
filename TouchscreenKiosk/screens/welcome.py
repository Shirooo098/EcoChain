"""Welcome Screen — First screen the user sees."""
from __future__ import annotations

import tkinter as tk
import tkinter.font as tkfont
# pyrefly: ignore [missing-import]
import customtkinter as ctk

import theme
from router import Router
from widgets.status_dot import StatusDot
from widgets.glow_animator import GlowAnimator


class WelcomeScreen(ctk.CTkFrame):
    """Dark splash screen with the EcoChain branding card."""

    def __init__(self, master: ctk.CTk, router: Router, **kwargs) -> None:
        super().__init__(master, corner_radius=0, fg_color=theme.BG_DARK, **kwargs)
        self.router = router

        self._build_footer()
        self._build_content()

    # ── Layout ────────────────────────────────────────────────────────────────

    def _build_content(self) -> None:
        center = ctk.CTkFrame(self, fg_color="transparent", corner_radius=0)
        center.pack(fill="both", expand=True)

        card = ctk.CTkFrame(center, corner_radius=18, fg_color=theme.SURFACE_CARD)
        card.pack(expand=True)

        inner = ctk.CTkFrame(card, fg_color="transparent", corner_radius=0)
        inner.pack(padx=56, pady=(44, 40))

        self._build_logo(inner)

        theme.make_label(
            inner, "EcoChain", size=28, color=theme.TEXT_HEADING, weight="bold",
        ).pack(pady=(0, 8))

        theme.make_label(
            inner,
            "Smart Recycling Kiosk. Turn your everyday\nwaste into valuable Eco Points.",
            size=13,
            color=theme.TEXT_BODY,
            justify="center",
            wraplength=300,
        ).pack(pady=(0, 28))

        # width=308 anchors the card to ≈420 px (308 + 56×2 padding)
        theme.make_primary_button(
            inner,
            "   ▶   Start Session",
            command=lambda: self.router.navigate_to("connect"),
            width=308,
        ).pack()

    def _build_logo(self, parent: ctk.CTkFrame) -> None:
        """Canvas ovals give geometrically perfect circles (CTkFrame corner_radius clips unevenly at large sizes)."""
        canvas = tk.Canvas(
            parent, width=108, height=108,
            bg=theme.SURFACE_CARD, highlightthickness=0,
        )
        canvas.pack(pady=(0, 20))

        glow_oval = canvas.create_oval(2, 2, 106, 106, fill=theme.LOGO_GLOW_DIM, outline="")
        canvas.create_oval(10, 10, 98, 98, fill=theme.LOGO_BG, outline="")

        try:
            leaf_font = tkfont.Font(family=theme.FONT_FAMILY, size=30)
        except Exception:
            leaf_font = tkfont.Font(size=30)
        canvas.create_text(54, 54, text="🌿", font=leaf_font, fill=theme.COLOR_PRIMARY)

        GlowAnimator(
            self, canvas, glow_oval,
            theme.LOGO_GLOW_DIM, theme.LOGO_GLOW_BRIGHT,
        ).start()

    def _build_footer(self) -> None:
        footer = ctk.CTkFrame(self, fg_color="transparent", corner_radius=0)
        footer.pack(side="bottom", fill="x", padx=28, pady=14)

        self._build_footer_links(footer)
        self._build_footer_status(footer)

    def _build_footer_links(self, footer: ctk.CTkFrame) -> None:
        links = ctk.CTkFrame(footer, fg_color="transparent", corner_radius=0)
        links.pack(side="left")
        for label in ("Help", "Language", "Privacy"):
            ctk.CTkButton(
                links,
                text=label,
                font=theme.ctk_font(12),
                fg_color="transparent",
                hover_color="#2a2b3a",
                text_color=theme.TEXT_MUTED,
                width=0,
                corner_radius=6,
                height=28,
            ).pack(side="left", padx=(0, 4))

    def _build_footer_status(self, footer: ctk.CTkFrame) -> None:
        status = ctk.CTkFrame(footer, fg_color="transparent", corner_radius=0)
        status.pack(side="right")
        StatusDot(status, size=8).pack(side="left", padx=(0, 7))
        theme.make_label(
            status, "Kiosk Online & Ready", size=12, color=theme.TEXT_MUTED,
        ).pack(side="left")
