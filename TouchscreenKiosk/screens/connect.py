"""Connect Account Screen — Tab-based login panel with Scan App QR, Show Kiosk QR, and Manual Login."""
from __future__ import annotations

import tkinter as tk
# pyrefly: ignore [missing-import]
import customtkinter as ctk

import theme
from router import Router

_KIOSK_QR_DATA = "--"

_TABS: list[tuple[str, str]] = [
    ("scan-app", "📱  Scan App QR"),
    ("show-kiosk", "⊞  Show Kiosk QR"),
    ("manual-login", "≡  Manual Login"),
]


class ConnectScreen(ctk.CTkFrame):
    """Light-background screen with a pill-shaped tab bar and swappable content card."""

    def __init__(self, master: ctk.CTk, router: Router, **kwargs) -> None:
        super().__init__(master, corner_radius=0, fg_color=theme.BG_LIGHT, **kwargs)
        self.router = router
        self._tab_buttons: dict[str, ctk.CTkButton] = {}
        self._content_area: ctk.CTkFrame | None = None

        self._build_layout()
        self._switch_tab("scan-app")

    # ── Layout ────────────────────────────────────────────────────────────────

    def _build_layout(self) -> None:
        ctk.CTkButton(
            self,
            text="← Back",
            font=theme.ctk_font(13),
            fg_color="transparent",
            hover_color=theme.BG_LIGHT,
            text_color=theme.TEXT_BODY,
            anchor="w",
            width=90, height=32,
            corner_radius=6,
            command=lambda: self.router.navigate_to("welcome"),
        ).pack(anchor="w", padx=40, pady=(28, 0))

        theme.make_label(
            self, "Connect Your Account", size=24, color=theme.TEXT_HEADING, weight="bold",
        ).pack(pady=(16, 0))

        self._build_tab_bar()

        self._content_area = ctk.CTkFrame(
            self, fg_color=theme.SURFACE_CARD, corner_radius=18,
        )
        self._content_area.pack(fill="both", expand=True, padx=40, pady=(0, 28))

    def _build_tab_bar(self) -> None:
        outer = ctk.CTkFrame(
            self,
            fg_color=theme.SURFACE_CARD, corner_radius=28,
            border_width=1, border_color=theme.COLOR_INPUT_BORDER,
        )
        outer.pack(pady=(18, 12))

        inner = ctk.CTkFrame(outer, fg_color="transparent", corner_radius=0)
        inner.pack(padx=3, pady=3)

        for tab_id, label in _TABS:
            btn = ctk.CTkButton(
                inner,
                text=label,
                font=theme.ctk_font(13),
                fg_color="transparent",
                text_color=theme.TEXT_BODY,
                hover_color="#f5f5f5",
                corner_radius=24,
                height=40, border_width=0,
                command=lambda tid=tab_id: self._switch_tab(tid),
            )
            btn.pack(side="left", padx=2)
            self._tab_buttons[tab_id] = btn

    # ── Tab switching ─────────────────────────────────────────────────────────

    def _switch_tab(self, tab_id: str) -> None:
        self._style_tab_buttons(tab_id)
        self._render_tab_content(tab_id)

    def _style_tab_buttons(self, active_tab: str) -> None:
        for tid, btn in self._tab_buttons.items():
            if tid == active_tab:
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

    def _render_tab_content(self, tab_id: str) -> None:
        if not self._content_area:
            return
        for child in self._content_area.winfo_children():
            child.destroy()

        renderers = {
            "scan-app": self._render_scan_app,
            "show-kiosk": self._render_show_kiosk,
            "manual-login": self._render_manual_login,
        }
        renderers[tab_id]()

    # ── Tab renderers ─────────────────────────────────────────────────────────

    def _make_tab_panel(self) -> ctk.CTkFrame:
        panel = ctk.CTkFrame(self._content_area, fg_color="transparent", corner_radius=0)
        panel.pack(expand=True)
        return panel

    def _render_scan_app(self) -> None:
        panel = self._make_tab_panel()
        self._build_scanner_viewport(panel)
        theme.make_label(
            panel,
            "Show your personal QR code from the EcoChain\napp to the scanner below.",
            size=13, color=theme.TEXT_BODY, justify="center",
        ).pack(pady=(18, 0))
        self._build_simulate_button(panel)

    def _render_show_kiosk(self) -> None:
        panel = self._make_tab_panel()
        self._build_qr_display(panel)
        theme.make_label(
            panel,
            "Scan this QR code using the EcoChain mobile\napp to connect.",
            size=13, color=theme.TEXT_BODY, justify="center",
        ).pack(pady=(18, 0))
        self._build_simulate_button(panel)

    def _render_manual_login(self) -> None:
        if not self._content_area:
            return

        # Outer frame fills the card; grid centers the form both axes
        outer = ctk.CTkFrame(self._content_area, fg_color="transparent", corner_radius=0)
        outer.pack(fill="both", expand=True)
        outer.grid_rowconfigure(0, weight=1)
        outer.grid_columnconfigure(0, weight=1)

        # Form frame — grid places it dead-center, pack sizes it to content
        form = ctk.CTkFrame(outer, fg_color="transparent", corner_radius=0)
        form.grid(row=0, column=0, padx=40, pady=20)

        # Greeting
        theme.make_label(
            form, "Sign in to your account", size=16, color=theme.TEXT_HEADING,
            weight="bold", anchor="w",
        ).pack(fill="x", pady=(0, 4))
        theme.make_label(
            form, "Enter your credentials to continue", size=12,
            color=theme.TEXT_MUTED, anchor="w",
        ).pack(fill="x", pady=(0, 18))

        # Email field
        self._build_form_field(form, "Email Address", "Enter your email")

        # Small gap then Password field
        ctk.CTkFrame(form, fg_color="transparent", height=10, corner_radius=0).pack(fill="x")
        self._build_form_field(form, "Password", "Enter your password", show="*")

        # Simulate Login button
        ctk.CTkButton(
            form, text="Simulate Login",
            font=theme.ctk_font_bold(13),
            fg_color=theme.COLOR_PRIMARY,
            hover_color=theme.COLOR_PRIMARY_HOVER,
            text_color=theme.TEXT_ON_PRIMARY,
            corner_radius=10, height=48, width=360,
            command=lambda: self.router.navigate_to("success"),
        ).pack(pady=(20, 0))

        # Subtle link to switch back to QR tabs
        ctk.CTkButton(
            form, text="Use QR Code instead",
            font=theme.ctk_font(12),
            fg_color="transparent",
            hover_color=theme.COLOR_BORDER_LIGHT,
            text_color=theme.TEXT_MUTED,
            border_width=0, corner_radius=8,
            height=34, width=360,
            command=lambda: self._switch_tab("scan-app"),
        ).pack(pady=(4, 0))

    # ── Scanner viewport ──────────────────────────────────────────────────────

    def _build_scanner_viewport(self, parent: ctk.CTkFrame) -> None:
        size = 180
        canvas = tk.Canvas(
            parent, width=size, height=size,
            bg=theme.COLOR_SCANNER_BG, highlightthickness=0,
        )
        canvas.pack()
        self._draw_qr_placeholder(canvas, size)
        self._draw_corner_brackets(canvas, size)

    @staticmethod
    def _draw_qr_placeholder(canvas: tk.Canvas, size: int) -> None:
        """Draw a simplified QR-style pattern as a visual placeholder."""
        for origin_x, origin_y in ((8, 8), (size - 40, 8), (8, size - 40)):
            canvas.create_rectangle(
                origin_x, origin_y, origin_x + 32, origin_y + 32,
                outline="white", width=1.5, fill="",
            )
            canvas.create_rectangle(
                origin_x + 8, origin_y + 8, origin_x + 24, origin_y + 24,
                fill="white", outline="",
            )

        import random
        rng = random.Random(42)
        for _ in range(28):
            cell_x = rng.randint(44, size - 52)
            cell_y = rng.randint(44, size - 52)
            canvas.create_rectangle(
                cell_x, cell_y, cell_x + 6, cell_y + 6,
                fill="white", outline="", stipple="gray50",
            )

    @staticmethod
    def _draw_corner_brackets(canvas: tk.Canvas, size: int) -> None:
        """Draw four L-shaped corner brackets over the scanner viewport."""
        margin = 14
        arm_length = 24
        end = size - margin
        color = theme.COLOR_SCANNER_ACCENT
        draw_opts = {"fill": color, "width": 2, "capstyle": "round"}

        corners = [
            (margin, margin + arm_length, margin, margin, margin + arm_length, margin),
            (end - arm_length, margin, end, margin, end, margin + arm_length),
            (margin, end - arm_length, margin, end, margin + arm_length, end),
            (end - arm_length, end, end, end, end, end - arm_length),
        ]
        for x1, y1, cx, cy, x2, y2 in corners:
            canvas.create_line(x1, y1, cx, cy, **draw_opts)
            canvas.create_line(cx, cy, x2, y2, **draw_opts)

    # ── QR display ────────────────────────────────────────────────────────────

    def _build_qr_display(self, parent: ctk.CTkFrame) -> None:
        """Render a QR code via the qrcode library, or fall back to a text placeholder."""
        try:
            import qrcode  # type: ignore
            # pyrefly: ignore [missing-import]
            from PIL import Image

            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_M,
                box_size=4, border=2,
            )
            qr.add_data(_KIOSK_QR_DATA)
            qr.make(fit=True)
            pil_img = qr.make_image(
                fill_color=theme.COLOR_SCANNER_ACCENT,
                back_color=theme.COLOR_SCANNER_BG,
            ).convert("RGB").resize((160, 160), Image.NEAREST)

            self._qr_image = ctk.CTkImage(light_image=pil_img, size=(160, 160))

            container = ctk.CTkFrame(
                parent, width=180, height=180,
                corner_radius=12, fg_color=theme.COLOR_SCANNER_BG,
            )
            container.pack()
            container.pack_propagate(False)
            ctk.CTkLabel(
                container, image=self._qr_image, text="", fg_color="transparent",
            ).place(relx=0.5, rely=0.5, anchor="center")

        except ImportError:
            canvas = tk.Canvas(
                parent, width=180, height=180,
                bg=theme.COLOR_SCANNER_BG, highlightthickness=0,
            )
            canvas.pack()
            canvas.create_text(
                90, 90,
                text="QR code\n(install qrcode)",
                fill=theme.COLOR_SCANNER_ACCENT,
                font=("Arial", 12), justify="center",
            )

    # ── Manual login form ─────────────────────────────────────────────────────

    @staticmethod
    def _build_form_field(
        parent: ctk.CTkFrame, label_text: str, placeholder: str, show: str = "",
    ) -> None:
        field = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        field.pack(fill="x")

        theme.make_label(
            field, label_text, size=12, color=theme.TEXT_HEADING, weight="bold", anchor="w",
        ).pack(fill="x", pady=(0, 6))

        entry = ctk.CTkEntry(
            field,
            placeholder_text=placeholder,
            font=theme.ctk_font(14),
            fg_color=theme.SURFACE_CARD,
            border_color=theme.COLOR_INPUT_BORDER,
            border_width=1, corner_radius=8,
            text_color=theme.TEXT_HEADING,
            placeholder_text_color=theme.TEXT_MUTED,
            height=44,
        )
        if show:
            entry.configure(show=show)
        entry.pack(fill="x")

    # ── Simulate login button ─────────────────────────────────────────────────

    def _build_simulate_button(self, parent: ctk.CTkFrame) -> None:
        theme.make_primary_button(
            parent,
            "Simulate Login",
            command=lambda: self.router.navigate_to("success"),
        ).pack(pady=(22, 0))
