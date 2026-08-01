"""
Connect Account Screen — Tab-based login panel.

Mirrors connect.ts with three tabs:
  1. Scan App QR   — camera viewport + corner bracket animation
  2. Show Kiosk QR — QR code generated from kiosk ID (qrcode library)
  3. Manual Login  — Email + Password entry fields

All three tabs end with "Simulate Login" which navigates to success.ts equivalent.
"""
from __future__ import annotations

import tkinter as tk
import customtkinter as ctk

import theme
from router import Router

# Kiosk QR payload (replace with dynamic value from backend later)
_KIOSK_QR_DATA = "https://ecochain.app/kiosk/K-123"

# Tab definitions: (internal id, display label)
_TABS: list[tuple[str, str]] = [
    ("scan-app", "📱  Scan App QR"),
    ("show-kiosk", "⊞  Show Kiosk QR"),
    ("manual-login", "≡  Manual Login"),
]


class ConnectScreen(ctk.CTkFrame):
    """
    Light-background screen with a pill-shaped tab bar and
    a swappable content card below it.
    """

    def __init__(self, master: ctk.CTk, router: Router, **kwargs) -> None:
        super().__init__(
            master,
            corner_radius=0,
            fg_color=theme.BG_LIGHT,
            **kwargs,
        )
        self.router = router
        self._tab_buttons: dict[str, ctk.CTkButton] = {}
        self._content_area: ctk.CTkFrame | None = None

        self._build_layout()
        self._switch_tab("scan-app")

    # ── Layout ────────────────────────────────────────────────────────────────

    def _build_layout(self) -> None:
        # ── Back button (top-left) ─────────────────────────────────────────
        ctk.CTkButton(
            self,
            text="← Back",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=13),
            fg_color="transparent",
            hover_color=theme.BG_LIGHT,
            text_color=theme.TEXT_BODY,
            anchor="w",
            width=90,
            height=32,
            corner_radius=6,
            command=lambda: self.router.navigate_to("welcome"),
        ).pack(anchor="w", padx=40, pady=(28, 0))

        # ── Heading ────────────────────────────────────────────────────────
        ctk.CTkLabel(
            self,
            text="Connect Your Account",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=24, weight="bold"),
            text_color=theme.TEXT_HEADING,
            fg_color="transparent",
        ).pack(pady=(16, 0))

        # ── Tab bar ────────────────────────────────────────────────────────
        self._build_tab_bar()

        # ── Content card (swapped per tab) ─────────────────────────────────
        self._content_area = ctk.CTkFrame(
            self,
            fg_color=theme.SURFACE_CARD,
            corner_radius=18,
        )
        self._content_area.pack(
            fill="both",
            expand=True,
            padx=40,
            pady=(0, 28),
        )

    def _build_tab_bar(self) -> None:
        """Pill-shaped segmented control with 3 tabs."""
        # Outer pill border
        outer = ctk.CTkFrame(
            self,
            fg_color=theme.SURFACE_CARD,
            corner_radius=28,
            border_width=1,
            border_color=theme.COLOR_INPUT_BORDER,
        )
        outer.pack(pady=(18, 12))

        # Inner frame provides the 3 px inset padding
        inner = ctk.CTkFrame(outer, fg_color="transparent", corner_radius=0)
        inner.pack(padx=3, pady=3)

        for tab_id, label in _TABS:
            btn = ctk.CTkButton(
                inner,
                text=label,
                font=ctk.CTkFont(family=theme.FONT_FAMILY, size=13),
                fg_color="transparent",
                text_color=theme.TEXT_BODY,
                hover_color="#f5f5f5",
                corner_radius=24,
                height=40,
                border_width=0,
                command=lambda tid=tab_id: self._switch_tab(tid),
            )
            btn.pack(side="left", padx=2)
            self._tab_buttons[tab_id] = btn

    # ── Tab switching ─────────────────────────────────────────────────────────

    def _switch_tab(self, tab_id: str) -> None:
        # Update button active/inactive styles
        for tid, btn in self._tab_buttons.items():
            if tid == tab_id:
                btn.configure(
                    fg_color=theme.COLOR_PRIMARY_LIGHT,
                    text_color=theme.COLOR_PRIMARY,
                    border_width=1,
                    border_color=theme.COLOR_PRIMARY,
                )
            else:
                btn.configure(
                    fg_color="transparent",
                    text_color=theme.TEXT_BODY,
                    border_width=0,
                )

        # Rebuild content area
        if self._content_area:
            for child in self._content_area.winfo_children():
                child.destroy()

            renderers = {
                "scan-app": self._render_scan_app,
                "show-kiosk": self._render_show_kiosk,
                "manual-login": self._render_manual_login,
            }
            renderers[tab_id]()

    # ── Tab renderers ─────────────────────────────────────────────────────────

    def _render_scan_app(self) -> None:
        """Tab 1: camera scanner viewport."""
        panel = ctk.CTkFrame(
            self._content_area, fg_color="transparent", corner_radius=0
        )
        panel.pack(expand=True)

        self._build_scanner_viewport(panel)

        ctk.CTkLabel(
            panel,
            text="Show your personal QR code from the EcoChain\napp to the scanner below.",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=13),
            text_color=theme.TEXT_BODY,
            justify="center",
            fg_color="transparent",
        ).pack(pady=(18, 0))

        self._build_simulate_button(panel)

    def _render_show_kiosk(self) -> None:
        """Tab 2: generated kiosk QR code."""
        panel = ctk.CTkFrame(
            self._content_area, fg_color="transparent", corner_radius=0
        )
        panel.pack(expand=True)

        self._build_qr_display(panel)

        ctk.CTkLabel(
            panel,
            text="Scan this QR code using the EcoChain mobile\napp to connect.",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=13),
            text_color=theme.TEXT_BODY,
            justify="center",
            fg_color="transparent",
        ).pack(pady=(18, 0))

        self._build_simulate_button(panel)

    def _render_manual_login(self) -> None:
        """Tab 3: email + password form."""
        panel = ctk.CTkFrame(
            self._content_area, fg_color="transparent", corner_radius=0
        )
        panel.pack(expand=True)

        self._build_form_field(panel, "Email Address", "Enter your email")
        ctk.CTkFrame(panel, fg_color="transparent", height=12, corner_radius=0).pack()
        self._build_form_field(panel, "Password", "Enter your password", show="*")

        self._build_simulate_button(panel)

    # ── Scanner viewport ──────────────────────────────────────────────────────

    def _build_scanner_viewport(self, parent: ctk.CTkFrame) -> None:
        size = 180
        canvas = tk.Canvas(
            parent,
            width=size,
            height=size,
            bg=theme.COLOR_SCANNER_BG,
            highlightthickness=0,
        )
        canvas.pack()

        self._draw_qr_placeholder(canvas, size)
        self._draw_corner_brackets(
            canvas, size,
            color=theme.COLOR_SCANNER_ACCENT,
            offset=14,
            arm=24,
            width=2,
        )

    @staticmethod
    def _draw_qr_placeholder(canvas: tk.Canvas, size: int) -> None:
        """Draw a simplified QR-style pattern as a visual placeholder."""
        # Three finder squares (top-left, top-right, bottom-left)
        for (ox, oy) in ((8, 8), (size - 40, 8), (8, size - 40)):
            canvas.create_rectangle(ox, oy, ox + 32, oy + 32,
                                    outline="white", width=1.5, fill="")
            canvas.create_rectangle(ox + 8, oy + 8, ox + 24, oy + 24,
                                    fill="white", outline="")

        # Scattered data cells
        import random
        rng = random.Random(42)
        for _ in range(28):
            x = rng.randint(44, size - 52)
            y = rng.randint(44, size - 52)
            canvas.create_rectangle(x, y, x + 6, y + 6,
                                    fill="white", outline="", stipple="gray50")

    @staticmethod
    def _draw_corner_brackets(
        canvas: tk.Canvas, size: int,
        color: str, offset: int, arm: int, width: int,
    ) -> None:
        """Draw four L-shaped corner brackets over the scanner viewport."""
        o, a, s = offset, arm, size
        caps = {"capstyle": "round"}

        def bracket(x1, y1, cx, cy, x2, y2):
            canvas.create_line(x1, y1, cx, cy, fill=color, width=width, **caps)
            canvas.create_line(cx, cy, x2, y2, fill=color, width=width, **caps)

        bracket(o, o + a, o, o, o + a, o)          # TL
        bracket(s - o - a, o, s - o, o, s - o, o + a)   # TR
        bracket(o, s - o - a, o, s - o, o + a, s - o)   # BL
        bracket(s - o - a, s - o, s - o, s - o, s - o, s - o - a)  # BR

    # ── QR display ────────────────────────────────────────────────────────────

    def _build_qr_display(self, parent: ctk.CTkFrame) -> None:
        """Render an actual QR code via the qrcode library, or fall back to a placeholder."""
        try:
            import qrcode  # type: ignore
            from PIL import Image

            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_M,
                box_size=4,
                border=2,
            )
            qr.add_data(_KIOSK_QR_DATA)
            qr.make(fit=True)
            pil_img = qr.make_image(
                fill_color=theme.COLOR_SCANNER_ACCENT,
                back_color=theme.COLOR_SCANNER_BG,
            ).convert("RGB")
            pil_img = pil_img.resize((160, 160), Image.NEAREST)

            # Keep a reference so the image isn't garbage-collected
            self._qr_image = ctk.CTkImage(light_image=pil_img, size=(160, 160))

            container = ctk.CTkFrame(
                parent, width=180, height=180,
                corner_radius=12,
                fg_color=theme.COLOR_SCANNER_BG,
            )
            container.pack()
            container.pack_propagate(False)

            ctk.CTkLabel(
                container,
                image=self._qr_image,
                text="",
                fg_color="transparent",
            ).place(relx=0.5, rely=0.5, anchor="center")

        except ImportError:
            # Fallback canvas placeholder if qrcode isn't installed
            size = 180
            canvas = tk.Canvas(
                parent, width=size, height=size,
                bg=theme.COLOR_SCANNER_BG,
                highlightthickness=0,
            )
            canvas.pack()
            canvas.create_text(
                size // 2, size // 2,
                text="QR code\n(install qrcode)",
                fill=theme.COLOR_SCANNER_ACCENT,
                font=("Arial", 12),
                justify="center",
            )

    # ── Manual login form ─────────────────────────────────────────────────────

    @staticmethod
    def _build_form_field(
        parent: ctk.CTkFrame,
        label_text: str,
        placeholder: str,
        show: str = "",
    ) -> None:
        field = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0, width=340)
        field.pack()
        field.pack_propagate(False)

        ctk.CTkLabel(
            field,
            text=label_text,
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=12, weight="bold"),
            text_color=theme.TEXT_HEADING,
            anchor="w",
            fg_color="transparent",
        ).pack(fill="x", pady=(0, 6))

        entry = ctk.CTkEntry(
            field,
            placeholder_text=placeholder,
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=14),
            fg_color=theme.SURFACE_CARD,
            border_color=theme.COLOR_INPUT_BORDER,
            border_width=1,
            corner_radius=8,
            text_color=theme.TEXT_HEADING,
            placeholder_text_color=theme.TEXT_MUTED,
            height=44,
        )
        if show:
            entry.configure(show=show)
        entry.pack(fill="x")

    # ── Simulate login button ─────────────────────────────────────────────────

    def _build_simulate_button(self, parent: ctk.CTkFrame) -> None:
        ctk.CTkButton(
            parent,
            text="Simulate Login",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=15, weight="bold"),
            fg_color=theme.COLOR_PRIMARY,
            hover_color=theme.COLOR_PRIMARY_HOVER,
            text_color=theme.TEXT_ON_PRIMARY,
            corner_radius=28,
            height=48,
            width=220,
            command=lambda: self.router.navigate_to("success"),
        ).pack(pady=(22, 0))
