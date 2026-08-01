"""
Dashboard Screen — Main user interaction hub after login.

Mirrors dashboard.ts with three layout zones:
  ┌────────────────────────────────────────────────┐ 62 px
  │  Top bar: EC badge | title+location | clock+user+logout │
  ├─────────────────────────┬──────────────────────┤
  │  Eco Points card (60%)  │  Quick-action cards  │ flex
  │  dark gradient bg        │  Rewards / Guide     │
  ├────────────────────────────────────────────────┤ 66 px
  │  Bottom nav: Home Rewards Guide History Profile │
  └────────────────────────────────────────────────┘

Live animations:
  • Location status dot blinks (StatusDot widget, 2.5 s cycle)
  • Clock label refreshes every 30 s
"""
from __future__ import annotations

import datetime
import customtkinter as ctk

import theme
from router import Router
from widgets.status_dot import StatusDot

# ── Mock data (mirrors dashboard.ts hardcoded constants) ─────────────────────
_MOCK_USER = {"name": "Jc Mendoza", "points": 2450, "next_tier": 3000}
_KIOSK_LOCATION = "K-123 Sto. Niño"

# Bottom nav items: (id, icon char, label, is_active)
_NAV_ITEMS: list[tuple[str, str, str, bool]] = [
    ("home",    "♻",  "Home",    True),
    ("rewards", "★",  "Rewards", False),
    ("guide",   "☰",  "Guide",   False),
    ("history", "⏱", "History", False),
    ("profile", "◎",  "Profile", False),
]


class DashboardScreen(ctk.CTkFrame):
    """Full 1024×600 dashboard with top bar, 2-column content, and bottom nav."""

    _TOPBAR_H = 62
    _BOTTOMNAV_H = 66

    def __init__(self, master: ctk.CTk, router: Router, **kwargs) -> None:
        super().__init__(
            master,
            corner_radius=0,
            fg_color=theme.BG_LIGHT,
            **kwargs,
        )
        self.router = router
        self._clock_label: ctk.CTkLabel | None = None

        # Pack order matters: bottom nav first so content fill gets what's left.
        self._build_bottom_nav()
        self._build_top_bar()
        self._build_content()

        self._tick_clock()

    # ── Top bar ───────────────────────────────────────────────────────────────

    def _build_top_bar(self) -> None:
        bar = ctk.CTkFrame(
            self,
            height=self._TOPBAR_H,
            fg_color=theme.SURFACE_CARD,
            corner_radius=0,
            border_width=0,
        )
        bar.pack(side="top", fill="x")
        bar.pack_propagate(False)

        inner = ctk.CTkFrame(bar, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True, padx=24)

        # ── EC logo badge ──────────────────────────────────────────────────
        logo = ctk.CTkFrame(
            inner, width=38, height=38,
            corner_radius=10,
            fg_color=theme.COLOR_PRIMARY,
        )
        logo.pack(side="left", pady=12)
        logo.pack_propagate(False)
        ctk.CTkLabel(
            logo,
            text="EC",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=13, weight="bold"),
            text_color=theme.TEXT_ON_PRIMARY,
            fg_color="transparent",
        ).place(relx=0.5, rely=0.5, anchor="center")

        # ── Title + location ───────────────────────────────────────────────
        info = ctk.CTkFrame(inner, fg_color="transparent", corner_radius=0)
        info.pack(side="left", padx=(12, 0), pady=12)

        ctk.CTkLabel(
            info,
            text="Dashboard",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=14, weight="bold"),
            text_color=theme.TEXT_HEADING,
            anchor="w",
            fg_color="transparent",
        ).pack(anchor="w")

        loc_row = ctk.CTkFrame(info, fg_color="transparent", corner_radius=0)
        loc_row.pack(anchor="w")

        StatusDot(loc_row, size=6).pack(side="left", padx=(0, 5), pady=2)

        ctk.CTkLabel(
            loc_row,
            text=f"{_KIOSK_LOCATION}  ·  Ready",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=11),
            text_color=theme.TEXT_MUTED,
            fg_color="transparent",
        ).pack(side="left")

        # ── Right cluster: logout | user badge | clock ─────────────────────
        right = ctk.CTkFrame(inner, fg_color="transparent", corner_radius=0)
        right.pack(side="right", pady=10)

        # Logout button
        ctk.CTkButton(
            right,
            text="→",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=16),
            fg_color="transparent",
            hover_color=theme.BG_LIGHT,
            text_color=theme.TEXT_MUTED,
            width=36,
            height=36,
            corner_radius=8,
            command=lambda: self.router.navigate_to("welcome"),
        ).pack(side="right", padx=(6, 0))

        # User badge pill
        user_pill = ctk.CTkFrame(
            right, fg_color=theme.BG_LIGHT, corner_radius=28
        )
        user_pill.pack(side="right", padx=(0, 8))

        ctk.CTkLabel(
            user_pill,
            text="◎",
            font=ctk.CTkFont(size=15),
            text_color=theme.COLOR_PRIMARY,
            fg_color="transparent",
        ).pack(side="left", padx=(12, 4), pady=6)

        user_text = ctk.CTkFrame(user_pill, fg_color="transparent", corner_radius=0)
        user_text.pack(side="left", padx=(0, 12))

        ctk.CTkLabel(
            user_text,
            text="Welcome back,",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=10),
            text_color=theme.TEXT_MUTED,
            anchor="w",
            fg_color="transparent",
        ).pack(anchor="w")

        ctk.CTkLabel(
            user_text,
            text=_MOCK_USER["name"],
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=12, weight="bold"),
            text_color=theme.TEXT_HEADING,
            anchor="w",
            fg_color="transparent",
        ).pack(anchor="w")

        # Clock pill
        clock_pill = ctk.CTkFrame(
            right, fg_color=theme.BG_LIGHT, corner_radius=28
        )
        clock_pill.pack(side="right", padx=(0, 8))

        ctk.CTkLabel(
            clock_pill,
            text="⏱",
            font=ctk.CTkFont(size=12),
            text_color=theme.TEXT_MUTED,
            fg_color="transparent",
        ).pack(side="left", padx=(12, 4), pady=6)

        self._clock_label = ctk.CTkLabel(
            clock_pill,
            text="",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=13, weight="bold"),
            text_color=theme.TEXT_HEADING,
            fg_color="transparent",
        )
        self._clock_label.pack(side="left", padx=(0, 12))

    def _tick_clock(self) -> None:
        """Update the clock label and reschedule every 30 seconds."""
        if self._clock_label is None:
            return
        now = datetime.datetime.now()
        # strftime gives zero-padded hours; lstrip removes leading zero
        time_str = now.strftime("%I:%M %p").lstrip("0") or "12:00 AM"
        try:
            self._clock_label.configure(text=time_str)
            self.after(30_000, self._tick_clock)
        except Exception:
            pass

    # ── Main content (2-column grid) ──────────────────────────────────────────

    def _build_content(self) -> None:
        content = ctk.CTkFrame(self, fg_color="transparent", corner_radius=0)
        content.pack(fill="both", expand=True, padx=24, pady=16)

        # Grid: left col (eco points) ~62%, right col (side cards) ~38%
        content.columnconfigure(0, weight=8)
        content.columnconfigure(1, weight=5)
        content.rowconfigure(0, weight=1)

        self._build_points_card(content)
        self._build_side_cards(content)

    def _build_points_card(self, parent: ctk.CTkFrame) -> None:
        """Large dark card with eco-points value, progress bar, and CTA."""
        card = ctk.CTkFrame(
            parent,
            fg_color=theme.POINTS_CARD_BG,
            corner_radius=18,
        )
        card.grid(row=0, column=0, sticky="nsew", padx=(0, 8))

        inner = ctk.CTkFrame(card, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True, padx=32, pady=28)

        # "Total Eco Points" label
        ctk.CTkLabel(
            inner,
            text="Total Eco Points",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=14),
            text_color=theme.POINTS_TEXT_DIM,
            anchor="w",
            fg_color="transparent",
        ).pack(fill="x", pady=(0, 4))

        # Points value + unit
        val_row = ctk.CTkFrame(inner, fg_color="transparent", corner_radius=0)
        val_row.pack(fill="x", pady=(0, 8))

        ctk.CTkLabel(
            val_row,
            text=f"{_MOCK_USER['points']:,}",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=52, weight="bold"),
            text_color=theme.TEXT_ON_PRIMARY,
            fg_color="transparent",
        ).pack(side="left")

        ctk.CTkLabel(
            val_row,
            text=" pts",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=22),
            text_color=theme.POINTS_TEXT_MUTED,
            anchor="s",
            fg_color="transparent",
        ).pack(side="left", pady=(0, 10))

        # Progress bar
        progress_pct = _MOCK_USER["points"] / _MOCK_USER["next_tier"]
        prog = ctk.CTkProgressBar(
            inner,
            height=10,
            corner_radius=5,
            fg_color=theme.PROGRESS_TRACK,
            progress_color=theme.PROGRESS_COLOR,
        )
        prog.pack(fill="x", pady=(0, 8))
        prog.set(progress_pct)

        # Tier progress label
        ctk.CTkLabel(
            inner,
            text=f"{_MOCK_USER['points']:,} / {_MOCK_USER['next_tier']:,} to next tier",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=12),
            text_color=theme.POINTS_TEXT_MUTED,
            anchor="e",
            fg_color="transparent",
        ).pack(fill="x", pady=(0, 0))

        # Spacer — pushes Start Recycling button to the bottom
        ctk.CTkFrame(inner, fg_color="transparent", corner_radius=0).pack(
            fill="both", expand=True
        )

        # Start Recycling CTA
        ctk.CTkButton(
            inner,
            text="♻   Start Recycling",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=16, weight="bold"),
            fg_color=theme.COLOR_PRIMARY,
            hover_color=theme.COLOR_PRIMARY_HOVER,
            text_color=theme.TEXT_ON_PRIMARY,
            corner_radius=12,
            height=52,
        ).pack(fill="x", pady=(16, 0))

    def _build_side_cards(self, parent: ctk.CTkFrame) -> None:
        """Two white quick-action cards stacked in the right column."""
        side = ctk.CTkFrame(parent, fg_color="transparent", corner_radius=0)
        side.grid(row=0, column=1, sticky="nsew", padx=(8, 0))

        side.rowconfigure(0, weight=1)
        side.rowconfigure(1, weight=1)
        side.columnconfigure(0, weight=1)

        self._build_quick_card(side, row=0, icon="★", title="Rewards", subtitle="View catalog", pady=(0, 8))
        self._build_quick_card(side, row=1, icon="☰", title="Recycling Guide", subtitle="What we accept", pady=(8, 0))

    @staticmethod
    def _build_quick_card(
        parent: ctk.CTkFrame,
        row: int,
        icon: str,
        title: str,
        subtitle: str,
        pady: tuple[int, int] = (0, 0),
    ) -> None:
        card = ctk.CTkFrame(
            parent,
            fg_color=theme.SURFACE_CARD,
            corner_radius=18,
        )
        card.grid(row=row, column=0, sticky="nsew", pady=pady)

        inner = ctk.CTkFrame(card, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True, padx=24, pady=22, anchor="w")

        ctk.CTkLabel(
            inner, text=icon,
            font=ctk.CTkFont(size=20),
            text_color=theme.COLOR_PRIMARY,
            anchor="w",
            fg_color="transparent",
        ).pack(fill="x", pady=(0, 12))

        ctk.CTkLabel(
            inner, text=title,
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=15, weight="bold"),
            text_color=theme.TEXT_HEADING,
            anchor="w",
            fg_color="transparent",
        ).pack(fill="x", pady=(0, 3))

        ctk.CTkLabel(
            inner, text=subtitle,
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=12),
            text_color=theme.TEXT_MUTED,
            anchor="w",
            fg_color="transparent",
        ).pack(fill="x")

        # Chevron anchored to right-center of the card
        ctk.CTkLabel(
            card, text="›",
            font=ctk.CTkFont(size=22),
            text_color=theme.TEXT_MUTED,
            fg_color="transparent",
        ).place(relx=1.0, rely=0.5, x=-20, anchor="e")

    # ── Bottom navigation bar ─────────────────────────────────────────────────

    def _build_bottom_nav(self) -> None:
        nav = ctk.CTkFrame(
            self,
            height=self._BOTTOMNAV_H,
            fg_color=theme.SURFACE_CARD,
            corner_radius=0,
        )
        nav.pack(side="bottom", fill="x")
        nav.pack_propagate(False)

        inner = ctk.CTkFrame(nav, fg_color="transparent", corner_radius=0)
        inner.pack(fill="both", expand=True)

        for nav_id, icon, label, active in _NAV_ITEMS:
            color = theme.COLOR_PRIMARY if active else theme.TEXT_MUTED

            # Each nav item is a simple frame acting as a button column
            item = ctk.CTkFrame(inner, fg_color="transparent", corner_radius=8)
            item.pack(side="left", expand=True, fill="both")

            ctk.CTkLabel(
                item,
                text=icon,
                font=ctk.CTkFont(size=18),
                text_color=color,
                fg_color="transparent",
            ).pack(pady=(10, 1))

            ctk.CTkLabel(
                item,
                text=label,
                font=ctk.CTkFont(family=theme.FONT_FAMILY, size=10, weight="bold"),
                text_color=color,
                fg_color="transparent",
            ).pack(pady=(0, 8))
