"""Dashboard Screen — Main user interaction hub after login."""
from __future__ import annotations

import datetime
# pyrefly: ignore [missing-import]
import customtkinter as ctk

import theme
from router import Router
from widgets.status_dot import StatusDot

_MOCK_USER = {"name": "Jc Mendoza", "points": 2450, "next_tier": 3000}
_KIOSK_LOCATION = "K-123 Sto. Niño"

_NAV_ITEMS: list[tuple[str, str, str]] = [
    ("home",    "♻",  "Home"),
    ("rewards", "★",  "Rewards"),
    ("guide",   "☰",  "Guide"),
    ("history", "⏱", "History"),
    ("profile", "◎",  "Profile"),
]

# ── Rewards data ──────────────────────────────────────────────────────────────

_REWARDS: list[dict[str, str | int]] = [
    {"category": "Voucher",   "title": "₱50 GCash Credit",    "desc": "Instant transfer to your e-wallet", "points": 500},
    {"category": "Load",      "title": "₱20 Mobile Load",     "desc": "All networks supported",            "points": 220},
    {"category": "Eco Goods", "title": "Reusable Tote Bag",    "desc": "EcoChain branded canvas tote",      "points": 800},
    {"category": "Eco Goods", "title": "Stainless Tumbler",    "desc": "500ml insulated bottle",            "points": 1500},
    {"category": "Voucher",   "title": "₱100 Grocery Voucher", "desc": "Redeemable at partner stores",     "points": 1000},
    {"category": "Eco Goods", "title": "Bamboo Utensil Set",   "desc": "Fork, spoon, knife & straw",       "points": 650},
]

_REWARD_TAG_STYLES: dict[str, tuple[str, str]] = {
    "Voucher":   ("#e0f2fe", "#0284c7"),
    "Load":      ("#dbeafe", "#2563eb"),
    "Eco Goods": ("#ecfdf5", "#059669"),
}

# ── Guide data ────────────────────────────────────────────────────────────────

_GUIDE_STEPS: list[tuple[str, str, str]] = [
    ("1", "Collect",  "Gather your recyclable materials at home"),
    ("2", "Deposit",  "Insert items into the kiosk scanner"),
    ("3", "Earn",     "Eco Points are credited instantly"),
]

_MATERIALS: list[dict[str, str | int]] = [
    {"category": "Plastic", "name": "PET Bottles",     "desc": "Water & soda bottles",          "points": 10},
    {"category": "Plastic", "name": "HDPE Bottles",    "desc": "Shampoo & detergent bottles",   "points": 15},
    {"category": "Metal",   "name": "Aluminum Cans",   "desc": "Soda & beer cans",              "points": 20},
    {"category": "Metal",   "name": "Tin Cans",        "desc": "Food & sardine cans",            "points": 15},
    {"category": "Plastic", "name": "Plastic Cups",    "desc": "Disposable drink cups",          "points": 5},
    {"category": "Paper",   "name": "Paper Cups",      "desc": "Coffee & milk tea cups",         "points": 5},
    {"category": "Paper",   "name": "OCC Cardboard",   "desc": "Corrugated shipping boxes",      "points": 25},
]

_MATERIAL_TAG_STYLES: dict[str, tuple[str, str]] = {
    "Plastic": ("#e0f2fe", "#0284c7"),
    "Metal":   ("#fef3c7", "#d97706"),
    "Paper":   ("#ecfdf5", "#059669"),
}


class DashboardScreen(ctk.CTkFrame):
    """Full 1024×600 dashboard with top bar, swappable content area, and bottom nav."""

    _TOPBAR_H = 62
    _BOTTOMNAV_H = 66

    def __init__(self, master: ctk.CTk, router: Router, **kwargs) -> None:
        super().__init__(master, corner_radius=0, fg_color=theme.BG_LIGHT, **kwargs)
        self.router = router
        self._clock_label: ctk.CTkLabel | None = None
        self._content_area: ctk.CTkFrame | None = None
        self._nav_icons: dict[str, ctk.CTkLabel] = {}
        self._nav_text_labels: dict[str, ctk.CTkLabel] = {}

        self._build_bottom_nav()
        self._build_top_bar()

        self._content_area = ctk.CTkFrame(self, fg_color="transparent", corner_radius=0)
        self._content_area.pack(fill="both", expand=True, padx=24, pady=16)

        self._switch_view("home")
        self._tick_clock()

    # ── View switching ────────────────────────────────────────────────────────

    def _switch_view(self, view: str) -> None:
        if self._content_area:
            for child in self._content_area.winfo_children():
                child.destroy()

        views = {
            "home": self._show_home,
            "rewards": self._show_rewards,
            "guide": self._show_guide,
        }
        views.get(view, self._show_home)()
        self._highlight_nav(view)

    def _highlight_nav(self, active_id: str) -> None:
        for nav_id in self._nav_icons:
            color = theme.COLOR_PRIMARY if nav_id == active_id else theme.TEXT_MUTED
            self._nav_icons[nav_id].configure(text_color=color)
            self._nav_text_labels[nav_id].configure(text_color=color)

    # ── Shared panel components ───────────────────────────────────────────────

    def _build_panel_header(self, parent: ctk.CTkFrame, title: str) -> None:
        header = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        header.pack(fill="x", pady=(0, 12))

        theme.make_label(
            header, title, size=22, color=theme.TEXT_HEADING, weight="bold",
        ).pack(side="left")

        ctk.CTkButton(
            header, text="Close Panel",
            font=theme.ctk_font(13),
            fg_color="transparent",
            hover_color=theme.COLOR_BORDER_LIGHT,
            text_color=theme.TEXT_BODY,
            border_width=1,
            border_color=theme.COLOR_INPUT_BORDER,
            corner_radius=8, height=36, width=110,
            command=lambda: self._switch_view("home"),
        ).pack(side="right")

    def _build_category_tag(
        self, parent: ctk.CTkFrame, category: str,
        styles: dict[str, tuple[str, str]],
    ) -> None:
        tag_bg, tag_fg = styles.get(category, ("#f0f0f0", "#666666"))
        tag = ctk.CTkFrame(parent, fg_color=tag_bg, corner_radius=6)
        tag.pack(anchor="w", pady=(0, 8))
        theme.make_label(tag, category, size=10, color=tag_fg, weight="bold").pack(padx=8, pady=2)

    # ── Top bar ───────────────────────────────────────────────────────────────

    def _build_top_bar(self) -> None:
        bar = ctk.CTkFrame(
            self, height=self._TOPBAR_H,
            fg_color=theme.SURFACE_CARD, corner_radius=0,
        )
        bar.pack(side="top", fill="x")
        bar.pack_propagate(False)

        inner = ctk.CTkFrame(bar, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True, padx=24)

        self._build_logo_badge(inner)
        self._build_title_location(inner)
        self._build_right_cluster(inner)

    def _build_logo_badge(self, parent: ctk.CTkFrame) -> None:
        logo = ctk.CTkFrame(
            parent, width=38, height=38,
            corner_radius=10, fg_color=theme.COLOR_PRIMARY,
        )
        logo.pack(side="left", pady=12)
        logo.pack_propagate(False)
        theme.make_label(
            logo, "EC", size=13, color=theme.TEXT_ON_PRIMARY, weight="bold",
        ).place(relx=0.5, rely=0.5, anchor="center")

    def _build_title_location(self, parent: ctk.CTkFrame) -> None:
        info = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        info.pack(side="left", padx=(12, 0), pady=12)

        theme.make_label(
            info, "Dashboard", size=14, color=theme.TEXT_HEADING, weight="bold", anchor="w",
        ).pack(anchor="w")

        loc_row = ctk.CTkFrame(info, fg_color="transparent", corner_radius=0)
        loc_row.pack(anchor="w")
        StatusDot(loc_row, size=6).pack(side="left", padx=(0, 5), pady=2)
        theme.make_label(
            loc_row, f"{_KIOSK_LOCATION}  ·  Ready", size=11, color=theme.TEXT_MUTED,
        ).pack(side="left")

    def _build_right_cluster(self, parent: ctk.CTkFrame) -> None:
        right = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        right.pack(side="right", pady=10)

        self._build_logout_button(right)
        self._build_user_pill(right)
        self._build_clock_pill(right)

    def _build_logout_button(self, parent: ctk.CTkFrame) -> None:
        ctk.CTkButton(
            parent, text="→",
            font=theme.ctk_font(16),
            fg_color="transparent", hover_color=theme.BG_LIGHT,
            text_color=theme.TEXT_MUTED,
            width=36, height=36, corner_radius=8,
            command=lambda: self.router.navigate_to("welcome"),
        ).pack(side="right", padx=(6, 0))

    def _build_user_pill(self, parent: ctk.CTkFrame) -> None:
        pill = ctk.CTkFrame(parent, fg_color=theme.BG_LIGHT, corner_radius=28)
        pill.pack(side="right", padx=(0, 8))

        theme.make_label(pill, "◎", size=15, color=theme.COLOR_PRIMARY).pack(
            side="left", padx=(12, 4), pady=6,
        )

        text_frame = ctk.CTkFrame(pill, fg_color="transparent", corner_radius=0)
        text_frame.pack(side="left", padx=(0, 12))

        theme.make_label(
            text_frame, "Welcome back,", size=10, color=theme.TEXT_MUTED, anchor="w",
        ).pack(anchor="w")
        theme.make_label(
            text_frame, _MOCK_USER["name"], size=12, color=theme.TEXT_HEADING,
            weight="bold", anchor="w",
        ).pack(anchor="w")

    def _build_clock_pill(self, parent: ctk.CTkFrame) -> None:
        pill = ctk.CTkFrame(parent, fg_color=theme.BG_LIGHT, corner_radius=28)
        pill.pack(side="right", padx=(0, 8))

        theme.make_label(pill, "⏱", size=12, color=theme.TEXT_MUTED).pack(
            side="left", padx=(12, 4), pady=6,
        )

        self._clock_label = theme.make_label(
            pill, "", size=13, color=theme.TEXT_HEADING, weight="bold",
        )
        self._clock_label.pack(side="left", padx=(0, 12))

    def _tick_clock(self) -> None:
        if self._clock_label is None:
            return
        now = datetime.datetime.now()
        time_str = now.strftime("%I:%M %p").lstrip("0") or "12:00 AM"
        try:
            self._clock_label.configure(text=time_str)
            self.after(30_000, self._tick_clock)
        except Exception:
            pass

    # ── Home view ─────────────────────────────────────────────────────────────

    def _show_home(self) -> None:
        home = ctk.CTkFrame(self._content_area, fg_color="transparent", corner_radius=0)
        home.pack(fill="both", expand=True)

        home.columnconfigure(0, weight=8)
        home.columnconfigure(1, weight=5)
        home.rowconfigure(0, weight=1)

        self._build_points_card(home)
        self._build_side_cards(home)

    def _build_points_card(self, parent: ctk.CTkFrame) -> None:
        card = ctk.CTkFrame(parent, fg_color=theme.POINTS_CARD_BG, corner_radius=18)
        card.grid(row=0, column=0, sticky="nsew", padx=(0, 8))

        inner = ctk.CTkFrame(card, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True, padx=32, pady=28)

        theme.make_label(
            inner, "Total Eco Points", size=14, color=theme.POINTS_TEXT_DIM, anchor="w",
        ).pack(fill="x", pady=(0, 4))

        self._build_points_value(inner)
        self._build_progress_bar(inner)

        ctk.CTkFrame(inner, fg_color="transparent", corner_radius=0).pack(fill="both", expand=True)

        theme.make_primary_button(
            inner, "♻   Start Recycling",
            command=lambda: None,
            width=0, corner_radius=12, height=52,
        ).pack(fill="x", pady=(16, 0))

    def _build_points_value(self, parent: ctk.CTkFrame) -> None:
        row = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        row.pack(fill="x", pady=(0, 8))

        theme.make_label(
            row, f"{_MOCK_USER['points']:,}", size=52, color=theme.TEXT_ON_PRIMARY, weight="bold",
        ).pack(side="left")

        theme.make_label(
            row, " pts", size=22, color=theme.POINTS_TEXT_MUTED, anchor="s",
        ).pack(side="left", pady=(0, 10))

    def _build_progress_bar(self, parent: ctk.CTkFrame) -> None:
        progress_pct = _MOCK_USER["points"] / _MOCK_USER["next_tier"]
        bar = ctk.CTkProgressBar(
            parent, height=10, corner_radius=5,
            fg_color=theme.PROGRESS_TRACK, progress_color=theme.PROGRESS_COLOR,
        )
        bar.pack(fill="x", pady=(0, 8))
        bar.set(progress_pct)

        theme.make_label(
            parent,
            f"{_MOCK_USER['points']:,} / {_MOCK_USER['next_tier']:,} to next tier",
            size=12, color=theme.POINTS_TEXT_MUTED, anchor="e",
        ).pack(fill="x")

    def _build_side_cards(self, parent: ctk.CTkFrame) -> None:
        side = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        side.grid(row=0, column=1, sticky="nsew", padx=(8, 0))

        side.rowconfigure(0, weight=1)
        side.rowconfigure(1, weight=1)
        side.columnconfigure(0, weight=1)

        self._build_quick_card(
            side, row=0, icon="★", title="Rewards",
            subtitle="View catalog", pady=(0, 8),
            command=lambda: self._switch_view("rewards"),
        )
        self._build_quick_card(
            side, row=1, icon="☰", title="Recycling Guide",
            subtitle="What we accept", pady=(8, 0),
            command=lambda: self._switch_view("guide"),
        )

    def _build_quick_card(
        self,
        parent: ctk.CTkFrame,
        row: int, icon: str, title: str, subtitle: str,
        pady: tuple[int, int] = (0, 0),
        command=None,
    ) -> None:
        card = ctk.CTkFrame(parent, fg_color=theme.SURFACE_CARD, corner_radius=18)
        card.grid(row=row, column=0, sticky="nsew", pady=pady)

        inner = ctk.CTkFrame(card, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True, padx=24, pady=22, anchor="w")

        theme.make_label(inner, icon, size=20, color=theme.COLOR_PRIMARY, anchor="w").pack(fill="x", pady=(0, 12))
        theme.make_label(inner, title, size=15, color=theme.TEXT_HEADING, weight="bold", anchor="w").pack(fill="x", pady=(0, 3))
        theme.make_label(inner, subtitle, size=12, color=theme.TEXT_MUTED, anchor="w").pack(fill="x")

        theme.make_label(card, "›", size=22, color=theme.TEXT_MUTED).place(
            relx=1.0, rely=0.5, x=-20, anchor="e",
        )

        if command:
            self._bind_click_recursive(card, command)

    # ── Rewards view ──────────────────────────────────────────────────────────

    def _show_rewards(self) -> None:
        rewards = ctk.CTkFrame(self._content_area, fg_color="transparent", corner_radius=0)
        rewards.pack(fill="both", expand=True)

        self._build_panel_header(rewards, "Rewards Catalog")
        self._build_balance_banner(rewards)
        self._build_rewards_grid(rewards)

    def _build_balance_banner(self, parent: ctk.CTkFrame) -> None:
        banner = ctk.CTkFrame(parent, fg_color=theme.POINTS_CARD_BG, corner_radius=16, height=110)
        banner.pack(fill="x", pady=(0, 14))
        banner.pack_propagate(False)

        inner = ctk.CTkFrame(banner, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True, padx=28, pady=16)

        theme.make_label(
            inner, "Available Balance", size=13, color=theme.POINTS_TEXT_DIM, anchor="w",
        ).pack(fill="x")

        self._build_balance_value(inner)
        self._build_balance_progress(inner)

    def _build_balance_value(self, parent: ctk.CTkFrame) -> None:
        row = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        row.pack(fill="x", pady=(2, 8))

        theme.make_label(
            row, f"{_MOCK_USER['points']:,}", size=36, color=theme.TEXT_ON_PRIMARY, weight="bold",
        ).pack(side="left")

        theme.make_label(
            row, "pts", size=18, color=theme.POINTS_TEXT_MUTED, anchor="s",
        ).pack(side="left", padx=(4, 0), pady=(0, 4))

    def _build_balance_progress(self, parent: ctk.CTkFrame) -> None:
        row = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        row.pack(fill="x")

        icon_circle = ctk.CTkFrame(row, width=28, height=28, corner_radius=14, fg_color="#1e3a5f")
        icon_circle.pack(side="left", padx=(0, 10))
        icon_circle.pack_propagate(False)
        theme.make_label(
            icon_circle, "🎁", size=12, color=theme.TEXT_ON_PRIMARY,
        ).place(relx=0.5, rely=0.5, anchor="center")

        bar = ctk.CTkProgressBar(
            row, height=8, corner_radius=4,
            fg_color=theme.PROGRESS_TRACK, progress_color=theme.PROGRESS_COLOR,
        )
        bar.pack(side="left", fill="x", expand=True)
        bar.set(_MOCK_USER["points"] / _MOCK_USER["next_tier"])

    def _build_rewards_grid(self, parent: ctk.CTkFrame) -> None:
        grid = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        grid.pack(fill="both", expand=True)

        for col in range(3):
            grid.columnconfigure(col, weight=1, uniform="reward_col")
        grid.rowconfigure(0, weight=1)
        grid.rowconfigure(1, weight=1)

        for index, reward in enumerate(_REWARDS):
            row, col = divmod(index, 3)
            self._build_reward_card(grid, reward, row, col)

    def _build_reward_card(
        self, parent: ctk.CTkFrame, reward: dict, row: int, col: int,
    ) -> None:
        padx = (0 if col == 0 else 5, 0 if col == 2 else 5)
        pady = (0 if row == 0 else 5, 5 if row == 0 else 0)

        card = ctk.CTkFrame(parent, fg_color=theme.SURFACE_CARD, corner_radius=14)
        card.grid(row=row, column=col, sticky="nsew", padx=padx, pady=pady)

        inner = ctk.CTkFrame(card, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True, padx=16, pady=14)

        self._build_category_tag(inner, str(reward["category"]), _REWARD_TAG_STYLES)

        theme.make_label(
            inner, str(reward["title"]), size=14, color=theme.TEXT_HEADING, weight="bold", anchor="w",
        ).pack(fill="x")
        theme.make_label(
            inner, str(reward["desc"]), size=11, color=theme.TEXT_MUTED, anchor="w",
        ).pack(fill="x", pady=(2, 0))

        ctk.CTkFrame(inner, fg_color="transparent", corner_radius=0).pack(fill="both", expand=True)

        self._build_reward_card_footer(inner, int(reward["points"]))

    def _build_reward_card_footer(self, parent: ctk.CTkFrame, points: int) -> None:
        footer = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        footer.pack(fill="x", pady=(8, 0))

        points_row = ctk.CTkFrame(footer, fg_color="transparent", corner_radius=0)
        points_row.pack(side="left", anchor="s")

        theme.make_label(
            points_row, f"{points:,}", size=16, color=theme.TEXT_HEADING, weight="bold",
        ).pack(side="left")
        theme.make_label(
            points_row, "pts", size=11, color=theme.TEXT_MUTED,
        ).pack(side="left", padx=(2, 0), pady=(0, 1))

        ctk.CTkButton(
            footer, text="Redeem",
            font=theme.ctk_font_bold(11),
            fg_color=theme.COLOR_PRIMARY,
            hover_color=theme.COLOR_PRIMARY_HOVER,
            text_color=theme.TEXT_ON_PRIMARY,
            corner_radius=8, height=30, width=70,
        ).pack(side="right")

    # ── Guide view ────────────────────────────────────────────────────────────

    def _show_guide(self) -> None:
        guide = ctk.CTkFrame(self._content_area, fg_color="transparent", corner_radius=0)
        guide.pack(fill="both", expand=True)

        self._build_panel_header(guide, "Recycling Guide")
        self._build_how_it_works_banner(guide)
        self._build_materials_section(guide)

    def _build_how_it_works_banner(self, parent: ctk.CTkFrame) -> None:
        banner = ctk.CTkFrame(parent, fg_color=theme.POINTS_CARD_BG, corner_radius=16, height=120)
        banner.pack(fill="x", pady=(0, 14))
        banner.pack_propagate(False)

        inner = ctk.CTkFrame(banner, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True, padx=28, pady=16)

        theme.make_label(
            inner, "How It Works", size=15, color=theme.POINTS_TEXT_DIM, weight="bold", anchor="w",
        ).pack(fill="x", pady=(0, 10))

        steps_row = ctk.CTkFrame(inner, fg_color="transparent", corner_radius=0)
        steps_row.pack(fill="x")

        for number, title, description in _GUIDE_STEPS:
            self._build_step_item(steps_row, number, title, description)

    def _build_step_item(
        self, parent: ctk.CTkFrame,
        number: str, title: str, description: str,
    ) -> None:
        item = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        item.pack(side="left", expand=True, fill="x")

        top_row = ctk.CTkFrame(item, fg_color="transparent", corner_radius=0)
        top_row.pack(fill="x", pady=(0, 4))

        circle = ctk.CTkFrame(top_row, width=28, height=28, corner_radius=14, fg_color="#1e3a5f")
        circle.pack(side="left", padx=(0, 8))
        circle.pack_propagate(False)
        theme.make_label(
            circle, number, size=12, color=theme.PROGRESS_COLOR, weight="bold",
        ).place(relx=0.5, rely=0.5, anchor="center")

        theme.make_label(
            top_row, title, size=13, color=theme.TEXT_ON_PRIMARY, weight="bold",
        ).pack(side="left")

        theme.make_label(
            item, description, size=11, color=theme.POINTS_TEXT_MUTED, anchor="w",
        ).pack(fill="x")

    def _build_materials_section(self, parent: ctk.CTkFrame) -> None:
        theme.make_label(
            parent, "Accepted Materials", size=16, color=theme.TEXT_HEADING, weight="bold", anchor="w",
        ).pack(fill="x", pady=(0, 10))

        grid = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        grid.pack(fill="both", expand=True)

        for col in range(4):
            grid.columnconfigure(col, weight=1, uniform="mat_col")
        grid.rowconfigure(0, weight=1)
        grid.rowconfigure(1, weight=1)

        for index, material in enumerate(_MATERIALS):
            row, col = divmod(index, 4)
            self._build_material_card(grid, material, row, col)

    def _build_material_card(
        self, parent: ctk.CTkFrame, material: dict, row: int, col: int,
    ) -> None:
        padx = (0 if col == 0 else 4, 0 if col == 3 else 4)
        pady = (0 if row == 0 else 4, 4 if row == 0 else 0)

        card = ctk.CTkFrame(parent, fg_color=theme.SURFACE_CARD, corner_radius=14)
        card.grid(row=row, column=col, sticky="nsew", padx=padx, pady=pady)

        inner = ctk.CTkFrame(card, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True, padx=14, pady=12)

        self._build_category_tag(inner, str(material["category"]), _MATERIAL_TAG_STYLES)

        theme.make_label(
            inner, "♻", size=22, color=theme.COLOR_PRIMARY,
        ).pack(pady=(0, 6))

        theme.make_label(
            inner, str(material["name"]), size=13, color=theme.TEXT_HEADING,
            weight="bold",
        ).pack()

        theme.make_label(
            inner, str(material["desc"]), size=10, color=theme.TEXT_MUTED,
        ).pack(pady=(2, 0))

        ctk.CTkFrame(inner, fg_color="transparent", corner_radius=0).pack(fill="both", expand=True)

        points_val = int(material["points"])
        theme.make_label(
            inner, f"{points_val} pts", size=13, color=theme.COLOR_PRIMARY, weight="bold",
        ).pack(pady=(4, 0))

    # ── Bottom navigation bar ─────────────────────────────────────────────────

    def _build_bottom_nav(self) -> None:
        nav = ctk.CTkFrame(
            self, height=self._BOTTOMNAV_H,
            fg_color=theme.SURFACE_CARD, corner_radius=0,
        )
        nav.pack(side="bottom", fill="x")
        nav.pack_propagate(False)

        inner = ctk.CTkFrame(nav, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True)

        for nav_id, icon, label in _NAV_ITEMS:
            is_default_active = (nav_id == "home")
            color = theme.COLOR_PRIMARY if is_default_active else theme.TEXT_MUTED

            item = ctk.CTkFrame(inner, fg_color="transparent", corner_radius=8)
            item.pack(side="left", expand=True, fill="both")

            icon_lbl = theme.make_label(item, icon, size=18, color=color)
            icon_lbl.pack(pady=(10, 1))

            text_lbl = theme.make_label(item, label, size=10, color=color, weight="bold")
            text_lbl.pack(pady=(0, 8))

            self._nav_icons[nav_id] = icon_lbl
            self._nav_text_labels[nav_id] = text_lbl

            if nav_id in ("home", "rewards", "guide"):
                self._bind_click_recursive(item, lambda nid=nav_id: self._switch_view(nid))

    # ── Utilities ─────────────────────────────────────────────────────────────

    @staticmethod
    def _bind_click_recursive(widget, command) -> None:
        """Bind a click handler to a widget and all its descendants."""
        widget.bind("<Button-1>", lambda _e: command())
        for child in widget.winfo_children():
            DashboardScreen._bind_click_recursive(child, command)
