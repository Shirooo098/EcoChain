"""
EcoChain Kiosk — Design Tokens
Mirrors every CSS custom property from src/styles/index.css.
Target: 10.1-inch HDMI Touchscreen at 1024×600.
"""
from __future__ import annotations

# ── Window ────────────────────────────────────────────────────────────────────
KIOSK_WIDTH = 1024
KIOSK_HEIGHT = 600

# ── Surface colors ────────────────────────────────────────────────────────────
BG_DARK = "#1e1f2b"
BG_DARK_SUBTLE = "#262738"
BG_LIGHT = "#f0f2f5"
SURFACE_CARD = "#ffffff"

# ── Brand / accent ────────────────────────────────────────────────────────────
COLOR_PRIMARY = "#4db6ac"
COLOR_PRIMARY_HOVER = "#3a9e94"
COLOR_PRIMARY_ACTIVE = "#2d8a82"
# Active tab fill ≈ rgba(77, 182, 172, 0.06) blended on white
COLOR_PRIMARY_LIGHT = "#f0faf9"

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
# Glow ring animation endpoints (light → bright green, sine pulse)
LOGO_GLOW_DIM = "#d1fae5"
LOGO_GLOW_BRIGHT = "#6ee7b7"

# ── Eco-points card (dark gradient approximation) ─────────────────────────────
POINTS_CARD_BG = "#1a2332"
# Progress bar track ≈ rgba(255,255,255,0.12) on #1a2332
PROGRESS_TRACK = "#2a3344"
PROGRESS_COLOR = "#3b82f6"
# Dimmed white text ≈ 70% opacity white on dark card
POINTS_TEXT_DIM = "#c0c4cc"
# Muted white text ≈ 50% opacity white on dark card
POINTS_TEXT_MUTED = "#8892a0"

# ── Checkmark glow ≈ rgba(77,182,172,0.15) on white ──────────────────────────
CHECKMARK_GLOW_BG = "#e4f4f3"

# ── Scanner / QR ──────────────────────────────────────────────────────────────
COLOR_SCANNER_BG = "#1a1e2e"
COLOR_SCANNER_ACCENT = "#4dd9e8"

# ── Borders / separators ──────────────────────────────────────────────────────
COLOR_INPUT_BORDER = "#d1d5db"
COLOR_BORDER_LIGHT = "#e5e7eb"

# ── Typography ────────────────────────────────────────────────────────────────
# On Pi, install Inter: sudo apt install fonts-inter
# Falls back gracefully to system sans-serif if not present.
FONT_FAMILY = "Inter"


def font(size: int, weight: str = "normal") -> tuple[str, int, str]:
    """Return a Tkinter font spec tuple."""
    return (FONT_FAMILY, size, weight)


def font_bold(size: int) -> tuple[str, int, str]:
    return (FONT_FAMILY, size, "bold")
