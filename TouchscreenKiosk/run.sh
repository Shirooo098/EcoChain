#!/usr/bin/env bash
# EcoChain Kiosk — Raspberry Pi 5 Launcher
# Run this script on the Pi to start the kiosk in fullscreen mode.
# Usage: bash run.sh

set -e

# Point Tkinter at the active display (required when running from SSH or autostart)
export DISPLAY=:0

# Navigate to script directory so relative imports work
cd "$(dirname "$0")"

# Launch kiosk — the KIOSK_FULLSCREEN env flag enables fullscreen + hides cursor in main.py
KIOSK_FULLSCREEN=1 python3 main.py
