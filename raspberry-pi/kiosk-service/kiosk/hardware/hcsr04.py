"""HC-SR04 ultrasonic distance over the Fallback Tray. The echo pin is 5V: wire it through a divider."""
import logging
import statistics
import time

from kiosk.hardware.gpio import GPIO, IS_ON_PI

logger = logging.getLogger(__name__)

SPEED_OF_SOUND_CM_S = 34_300
MOCK_DISTANCE_CM = 40.0  # off-Pi: an empty tray, so mock sorts never look like a missed divert


class TraySensorError(RuntimeError):
    """No echo within the timeout: the sensor is unplugged or blocked."""


class HCSR04:
    def __init__(self, trig: int, echo: int, samples: int = 5, timeout_s: float = 0.03) -> None:
        self.trig, self.echo, self.samples, self.timeout_s = trig, echo, samples, timeout_s
        if IS_ON_PI:  # pragma: no cover - hardware only
            GPIO.setwarnings(False)
            GPIO.setmode(GPIO.BCM)
            GPIO.setup(trig, GPIO.OUT, initial=GPIO.LOW)
            GPIO.setup(echo, GPIO.IN)

    def distance_cm(self) -> float:
        """Median of several pings, so one stray echo can't fake a drop."""
        if not IS_ON_PI:
            return MOCK_DISTANCE_CM
        readings = []
        for _ in range(self.samples):  # pragma: no cover - hardware only
            readings.append(self._ping_cm())
            time.sleep(0.06)  # let the previous echo die out
        return statistics.median(readings)

    def _ping_cm(self) -> float:  # pragma: no cover - hardware only
        GPIO.output(self.trig, True)
        time.sleep(0.00001)
        GPIO.output(self.trig, False)
        start = self._wait_for(1)
        end = self._wait_for(0)
        return (end - start) * SPEED_OF_SOUND_CM_S / 2

    def _wait_for(self, level: int) -> float:  # pragma: no cover - hardware only
        deadline = time.monotonic() + self.timeout_s
        while GPIO.input(self.echo) != level:
            if time.monotonic() > deadline:
                raise TraySensorError(f"HC-SR04 echo timeout on BCM {self.echo}")
        return time.monotonic()
