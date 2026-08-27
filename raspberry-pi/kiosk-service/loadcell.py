import logging
import time
from typing import List, Optional

logger = logging.getLogger(__name__)

try:  # pragma: no cover - only satisfiable on Raspberry Pi hardware
    import RPi.GPIO as GPIO

    IS_ON_PI = True
except ImportError:
    GPIO = None
    IS_ON_PI = False


class LoadCellUnavailableError(RuntimeError):
    """Raised when the physical load cell cannot be read."""


class HX711LoadCell:
    """Reads grams off an HX711 amplifier wired to the Pi's GPIO pins.

    Bit-bangs the HX711 serial protocol directly through RPi.GPIO so no
    third-party sensor driver is required. On non-Pi platforms (development,
    CI) it degrades to a deterministic mock so the HTTP surface stays usable.
    """

    def __init__(
        self,
        dout_pin: int = 5,
        sck_pin: int = 6,
        reference_unit: float = 430.0,
        tare_offset: int = 0,
        stable_band_grams: float = 2.0,
    ) -> None:
        self.dout_pin = dout_pin
        self.sck_pin = sck_pin
        self.reference_unit = reference_unit if reference_unit > 0 else 430.0
        self.tare_offset = tare_offset
        self.stable_band_grams = stable_band_grams
        self._recent_readings: List[float] = []
        if IS_ON_PI:
            self._setup_gpio()

    def _setup_gpio(self) -> None:  # pragma: no cover - hardware only
        GPIO.setwarnings(False)
        GPIO.setmode(GPIO.BCM)
        GPIO.setup(self.sck_pin, GPIO.OUT, initial=GPIO.LOW)
        GPIO.setup(self.dout_pin, GPIO.IN)
        logger.info("HX711 configured on DOUT=%s SCK=%s", self.dout_pin, self.sck_pin)

    def _read_raw_count(self) -> int:  # pragma: no cover - hardware only
        # Wait for the converter to signal readiness (DOUT goes low).
        timeout = time.time() + 2.0
        while GPIO.input(self.dout_pin) == 1:
            if time.time() > timeout:
                raise LoadCellUnavailableError("HX711 did not become ready in time.")
            time.sleep(0.002)

        value = 0
        for _ in range(24):
            GPIO.output(self.sck_pin, True)
            value = (value << 1) | (1 if GPIO.input(self.dout_pin) else 0)
            GPIO.output(self.sck_pin, False)

        # One extra pulse selects gain=128 and readies the next conversion.
        GPIO.output(self.sck_pin, True)
        GPIO.output(self.sck_pin, False)

        if value & 0x800000:  # two's-complement sign bit
            value |= ~0xFFFFFF
        return int(value)

    def read_grams(self) -> float:
        if not IS_ON_PI:
            return round(25.0 + (time.time() % 2), 1)
        raw = self._read_raw_count()
        return (raw - self.tare_offset) / self.reference_unit

    def is_stable(self) -> bool:
        """True when the last few readings sit inside the stability band."""
        band = self.stable_band_grams
        window = self._recent_readings[-5:]
        return len(window) >= 3 and (max(window) - min(window)) <= band

    def record(self, grams: float) -> float:
        """Store a reading for stability tracking and return it."""
        self._recent_readings.append(grams)
        del self._recent_readings[:-10]
        return grams

    def tare(self, samples: int = 10) -> Optional[int]:
        """Re-zero the scale from the current empty-plate reading."""
        if not IS_ON_PI:
            return None
        readings = [self._read_raw_count() for _ in range(samples)]
        self.tare_offset = sum(readings) // len(readings)
        logger.info("HX711 re-tared to offset %s", self.tare_offset)
        return self.tare_offset
