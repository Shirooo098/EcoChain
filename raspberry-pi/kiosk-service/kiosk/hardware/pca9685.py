"""PCA9685 servo board over I2C at 50 Hz, addressed in pulse microseconds."""
import logging
import time

from kiosk.hardware.gpio import IS_ON_PI

logger = logging.getLogger(__name__)

MODE1, PRESCALE, LED0_ON_L = 0x00, 0xFE, 0x06
PRESCALE_50HZ = 121  # round(25 MHz / (4096 * 50 Hz)) - 1
PERIOD_US = 20_000


class PCA9685:
    """Real board on the Pi (a missing board raises, never mocks); records pulses only elsewhere."""

    def __init__(self, bus: int = 1, address: int = 0x40) -> None:
        self.address = address
        self.pulses: dict[int, int] = {}
        self._bus = None
        if IS_ON_PI:  # pragma: no cover - hardware only
            from smbus2 import SMBus

            self._bus = SMBus(bus)
            self._bus.write_byte_data(address, MODE1, 0x10)  # sleep so the prescaler can be set
            self._bus.write_byte_data(address, PRESCALE, PRESCALE_50HZ)
            self._bus.write_byte_data(address, MODE1, 0x20)  # wake with register auto-increment
            time.sleep(0.001)  # oscillator start-up
            logger.info("PCA9685 ready on bus %s address %#x", bus, address)

    def set_pulse_us(self, channel: int, pulse_us: int) -> None:
        if not 0 <= channel <= 15 or not 0 <= pulse_us < PERIOD_US:
            raise ValueError(f"invalid servo command channel={channel} pulse_us={pulse_us}")
        ticks = round(pulse_us * 4096 / PERIOD_US)
        if self._bus is not None:  # pragma: no cover - hardware only
            self._bus.write_i2c_block_data(self.address, LED0_ON_L + 4 * channel, [0, 0, ticks & 0xFF, ticks >> 8])
        else:
            logger.info("mock servo ch%s -> %sus", channel, pulse_us)
        self.pulses[channel] = pulse_us
