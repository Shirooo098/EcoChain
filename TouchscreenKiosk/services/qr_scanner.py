"""
EcoChain Kiosk — QR Scanner Service (Placeholder)

Reads QR codes from the Raspberry Pi camera using OpenCV + pyzbar.
This module is intentionally a stub: the Connect screen uses a
"Simulate Login" button while camera hardware is confirmed.

To activate on Pi:
  1. pip install opencv-python-headless pyzbar
  2. Replace the placeholder body in QRScanner.start() with the real loop.
"""
from __future__ import annotations

import threading
from typing import Callable

# Optional imports — guarded so the app starts without camera packages.
try:
    import cv2  # type: ignore
    import pyzbar.pyzbar as pyzbar  # type: ignore
    _CAMERA_AVAILABLE = True
except ImportError:
    _CAMERA_AVAILABLE = False


class QRScanner:
    """
    Background thread that continuously reads frames from the Pi camera
    and fires *on_scan(payload)* when a QR code is detected.

    Usage:
        scanner = QRScanner(on_scan=lambda data: router.navigate_to("success"))
        scanner.start()
        # ... later:
        scanner.stop()
    """

    def __init__(self, on_scan: Callable[[str], None], device_index: int = 0) -> None:
        self._on_scan = on_scan
        self._device_index = device_index
        self._running = False
        self._thread: threading.Thread | None = None

    @property
    def camera_available(self) -> bool:
        return _CAMERA_AVAILABLE

    def start(self) -> None:
        """Start the scanner in a daemon background thread."""
        if not _CAMERA_AVAILABLE:
            print("[QRScanner] opencv / pyzbar not installed — scanner disabled.")
            return
        if self._running:
            return

        self._running = True
        self._thread = threading.Thread(target=self._loop, daemon=True)
        self._thread.start()

    def stop(self) -> None:
        """Signal the scanner loop to exit."""
        self._running = False

    def _loop(self) -> None:
        cap = cv2.VideoCapture(self._device_index)
        if not cap.isOpened():
            print(f"[QRScanner] Could not open camera at index {self._device_index}.")
            self._running = False
            return

        print("[QRScanner] Camera opened — scanning for QR codes...")
        try:
            while self._running:
                ret, frame = cap.read()
                if not ret:
                    continue

                decoded = pyzbar.decode(frame)
                for obj in decoded:
                    payload = obj.data.decode("utf-8", errors="replace")
                    print(f"[QRScanner] Detected: {payload}")
                    self._on_scan(payload)
                    # Pause briefly to avoid firing multiple times on one scan
                    import time
                    time.sleep(1.5)
        finally:
            cap.release()
            print("[QRScanner] Camera released.")
