"""EcoChain Kiosk — Design Tokens & UI Factories

Target: 10.1-inch HDMI Touchscreen at 1024×600.
"""
from __future__ import annotations

# pyrefly: ignore [missing-import]
import customtkinter as ctk

# ── Window ────────────────────────────────────────────────────────────────────
KIOSK_WIDTH = 1024
KIOSK_HEIGHT = 600

# ── Surface colors ────────────────────────────────────────────────────────────
BG_DARK = "#1e1f2b"
BG_DARK_SUBTLE = "#262738"
BG_LIGHT = "#f0f2f5"
SURFACE_CARD = "#ffffff"

# ── Brand / accent ────────────────────────────────────────────────────────────
COLOR_PRIMARY        = "#5FA8D3"   # steel blue
COLOR_PRIMARY_HOVER  = "#4A93BE"   # ~12% darker
COLOR_PRIMARY_ACTIVE = "#3A7FA8"   # ~24% darker
COLOR_PRIMARY_LIGHT  = "#E8F4FB"   # pale tint for badge backgrounds

# ── Text hierarchy ────────────────────────────────────────────────────────────
TEXT_HEADING = "#1a1a2e"
TEXT_BODY = "#6b7280"
TEXT_MUTED = "#9ca3af"
TEXT_ON_PRIMARY = "#ffffff"

# ── Status ────────────────────────────────────────────────────────────────────
COLOR_ONLINE = "#22c55e"
COLOR_ONLINE_DIM = "#14532d"

# ── Logo badge ────────────────────────────────────────────────────────────────
LOGO_BG = "#ecfdf5"
LOGO_GLOW_DIM = "#d1fae5"
LOGO_GLOW_BRIGHT = "#6ee7b7"

# ── Eco-points card ───────────────────────────────────────────────────────────
POINTS_CARD_BG = "#1a2332"
PROGRESS_TRACK = "#2a3344"
PROGRESS_COLOR = "#3b82f6"
POINTS_TEXT_DIM = "#c0c4cc"
POINTS_TEXT_MUTED = "#8892a0"

# ── Checkmark glow ────────────────────────────────────────────────────────────
CHECKMARK_GLOW_BG = "#e4f4f3"

# ── Scanner / QR ──────────────────────────────────────────────────────────────
COLOR_SCANNER_BG = "#1a1e2e"
COLOR_SCANNER_ACCENT = "#4dd9e8"

# ── Borders / separators ──────────────────────────────────────────────────────
COLOR_INPUT_BORDER = "#d1d5db"
COLOR_BORDER_LIGHT = "#e5e7eb"

# ── Typography ────────────────────────────────────────────────────────────────
FONT_FAMILY = "Inter"


# ── Font factories ────────────────────────────────────────────────────────────

def ctk_font(size: int, weight: str = "normal") -> ctk.CTkFont:
    """Return a CTkFont with the kiosk font family."""
    return ctk.CTkFont(family=FONT_FAMILY, size=size, weight=weight)


def ctk_font_bold(size: int) -> ctk.CTkFont:
    """Return a bold CTkFont with the kiosk font family."""
    return ctk.CTkFont(family=FONT_FAMILY, size=size, weight="bold")


# ── Widget factories ──────────────────────────────────────────────────────────

def make_label(
    parent: ctk.CTkBaseClass,
    text: str,
    size: int,
    color: str,
    *,
    weight: str = "normal",
    **kwargs,
) -> ctk.CTkLabel:
    """Create a styled CTkLabel. Extra kwargs are forwarded to CTkLabel."""
    return ctk.CTkLabel(
        parent,
        text=text,
        font=ctk_font(size, weight),
        text_color=color,
        fg_color="transparent",
        **kwargs,
    )


def make_primary_button(
    parent: ctk.CTkBaseClass,
    text: str,
    command,
    *,
    width: int = 220,
    height: int = 48,
    corner_radius: int = 28,
    **kwargs,
) -> ctk.CTkButton:
    """Create the standard teal pill CTA button."""
    return ctk.CTkButton(
        parent,
        text=text,
        font=ctk_font_bold(15),
        fg_color=COLOR_PRIMARY,
        hover_color=COLOR_PRIMARY_HOVER,
        text_color=TEXT_ON_PRIMARY,
        corner_radius=corner_radius,
        height=height,
        width=width,
        command=command,
        **kwargs,
    )
