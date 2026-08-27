import logging
import threading
from typing import Optional, Tuple

import cv2
import numpy as np

logger = logging.getLogger(__name__)


class CameraCapture:
    """Thread-safe singleton wrapper around a USB webcam via OpenCV.

    Multiple requests poll the same physical camera, so every read is guarded
    by a lock and the most recent frame is cached for immediate consumers.
    """

    def __init__(self, camera_index: int = 0, width: int = 640, height: int = 480) -> None:
        self.camera_index = camera_index
        self.width = width
        self.height = height
        self._capture: Optional[cv2.VideoCapture] = None
        self._lock = threading.Lock()
        self._last_frame: Optional[np.ndarray] = None

    def is_open(self) -> bool:
        return self._capture is not None and self._capture.isOpened()

    def start(self) -> None:
        with self._lock:
            if self.is_open():
                return
            capture = cv2.VideoCapture(self.camera_index)
            if not capture.isOpened():
                capture.release()
                raise RuntimeError(f"Could not open webcam at index {self.camera_index}.")
            capture.set(cv2.CAP_PROP_FRAME_WIDTH, self.width)
            capture.set(cv2.CAP_PROP_FRAME_HEIGHT, self.height)
            capture.set(cv2.CAP_PROP_FPS, 30)
            self._capture = capture
            logger.info("Camera %s opened at %sx%s", self.camera_index, self.width, self.height)

    def read(self) -> np.ndarray:
        """Return the latest BGR frame. Raises RuntimeError when the device fails."""
        with self._lock:
            if self._capture is None or not self._capture.isOpened():
                raise RuntimeError("Camera has not been started.")
            grabbed, frame = self._capture.read()
            if not grabbed:
                raise RuntimeError("Failed to read frame from webcam.")
            self._last_frame = frame
            return frame

    def release(self) -> None:
        with self._lock:
            if self._capture is not None:
                self._capture.release()
                self._capture = None


def to_rgb_array(frame_bgr: np.ndarray) -> Tuple[np.ndarray, int, int]:
    """Convert an OpenCV BGR frame into the RGB pixel array Pillow consumes."""
    rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
    height, width = rgb.shape[:2]
    return rgb, width, height
