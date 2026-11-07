"""One L298N channel driving a DC motor. Its only move is a bounded run that always ends stopped."""
import logging
import threading
import time
from typing import Callable

from kiosk.hardware.gpio import GPIO, IS_ON_PI

logger = logging.getLogger(__name__)

FORWARD, REVERSE = "forward", "reverse"


class DcMotor:
    def __init__(self, name: str, in1: int, in2: int, sleep: Callable[[float], None] = time.sleep) -> None:
        self.name, self.in1, self.in2, self._sleep = name, in1, in2, sleep
        if IS_ON_PI:  # pragma: no cover - hardware only
            GPIO.setwarnings(False)
            GPIO.setmode(GPIO.BCM)
            GPIO.setup(in1, GPIO.OUT, initial=GPIO.LOW)
            GPIO.setup(in2, GPIO.OUT, initial=GPIO.LOW)

    def run(self, direction: str, seconds: float, cancel: threading.Event | None = None) -> None:
        """Run for `seconds`, or until `cancel` is set; always ends stopped."""
        if direction not in (FORWARD, REVERSE) or not seconds >= 0:
            raise ValueError(f"invalid {self.name} move {direction!r} for {seconds!r}s")
        try:
            if cancel is not None and cancel.is_set():
                return
            self._drive(direction)
            if cancel is None:
                self._sleep(seconds)
            else:
                cancel.wait(seconds)
        finally:
            self.stop()

    def stop(self) -> None:
        self._drive(None)

    def _drive(self, direction: str | None) -> None:
        if IS_ON_PI:  # pragma: no cover - hardware only
            GPIO.output(self.in1, direction == FORWARD)
            GPIO.output(self.in2, direction == REVERSE)
        else:
            logger.info("mock %s %s", self.name, direction or "stop")
