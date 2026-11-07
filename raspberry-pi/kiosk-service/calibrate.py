"""Item Sorting calibration: drive one part at a time to find the SWEEPER_*, ACTUATOR_* and BELT_RUN_S values.

Run on the Kiosk with kiosk-service stopped (both would drive the same pins and I2C bus).
Needs only the pin/board settings (ACTUATOR_PINS, BELT_PINS, I2C_BUS, PCA9685_ADDRESS), so it
works before any Sweeper is calibrated and without backend credentials. It reads the process
environment only, so export the kiosk-service environment first or the default pins are used.

  python calibrate.py sweeper 3 1500        # move Sweeper channel 3 to 1500 us (find rest and gate pulses)
  python calibrate.py actuator extend 1.7   # extend the actuator for 1.7 s (find ACTUATOR_PUSH_S)
  python calibrate.py actuator retract 1.7  # retract it again (find ACTUATOR_RETRACT_S)
  python calibrate.py belt 6                # run the belt 6 s (time Chamber to end of belt, add a margin)
  python calibrate.py tray                  # print the Fallback Tray distance (empty vs. with an item: TRAY_DROP_CM)
"""
import argparse
import os
import sys

import httpx

from kiosk.config import SortingBoard
from kiosk.hardware.hcsr04 import HCSR04
from kiosk.hardware.l298n import FORWARD, REVERSE, DcMotor
from kiosk.hardware.pca9685 import PCA9685


def service_running(host: str, port: int) -> bool:
    try:
        httpx.get(f"http://{host}:{port}/health", timeout=1)
    except httpx.TransportError:
        return False
    return True  # any HTTP answer means the service owns the hardware


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parts = parser.add_subparsers(dest="part", required=True)
    sweeper = parts.add_parser("sweeper", help="move one PCA9685 channel to a pulse width")
    sweeper.add_argument("channel", type=int, choices=range(16), metavar="channel")
    sweeper.add_argument("pulse_us", type=int, help="pulse width in microseconds (500-2500)")
    actuator = parts.add_parser("actuator", help="extend or retract the linear actuator")
    actuator.add_argument("direction", choices=("extend", "retract"))
    actuator.add_argument("seconds", type=float)
    belt = parts.add_parser("belt", help="run the belt forward")
    belt.add_argument("seconds", type=float)
    parts.add_parser("tray", help="print the Fallback Tray distance in cm")
    return parser


def main(argv: list[str] | None = None) -> None:
    args = build_parser().parse_args(argv)
    if args.part == "sweeper" and not 500 <= args.pulse_us <= 2500:
        sys.exit("pulse_us must be between 500 and 2500")
    host = os.environ.get("KIOSK_SERVICE_HOST", "127.0.0.1")
    port = int(os.environ.get("KIOSK_SERVICE_PORT", "8000"))
    if service_running(host, port):
        sys.exit(f"kiosk-service is answering on {host}:{port}; stop it first (it drives the same pins and I2C bus)")
    board = SortingBoard.from_env()
    actuator = DcMotor("actuator", *board.actuator_pins)
    belt = DcMotor("belt", *board.belt_pins)
    try:
        if args.part == "sweeper":
            PCA9685(board.i2c_bus, board.pca9685_address).set_pulse_us(args.channel, args.pulse_us)
        elif args.part == "actuator":
            actuator.run(FORWARD if args.direction == "extend" else REVERSE, args.seconds)
        elif args.part == "belt":
            belt.run(FORWARD, args.seconds)
        else:
            print(f"tray distance: {HCSR04(*board.tray_pins).distance_cm():.1f} cm")
    except KeyboardInterrupt:
        sys.exit("interrupted; motors stopped")
    finally:
        actuator.stop()
        belt.stop()
    print(f"done: {' '.join(argv if argv is not None else sys.argv[1:])}")


if __name__ == "__main__":
    main()
