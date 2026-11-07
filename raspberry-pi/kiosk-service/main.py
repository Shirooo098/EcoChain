"""Kiosk service entrypoint: open the real hardware and serve the loopback API (`python main.py`)."""
import logging

from kiosk.app import create_app
from kiosk.config import Settings, SortingSettings
from kiosk.detection import ModelEngine
from kiosk.draft_store import DraftStore
from kiosk.hardware.camera import CameraCapture
from kiosk.hardware.hcsr04 import HCSR04
from kiosk.hardware.l298n import DcMotor
from kiosk.hardware.loadcell import HX711LoadCell
from kiosk.hardware.pca9685 import PCA9685
from kiosk.sorting import Sorter

logger = logging.getLogger(__name__)


def build_sorter(sorting: SortingSettings) -> Sorter:
    """Real drivers; if one fails to open (e.g. servo board unplugged) start Out of Service, not crash-loop."""
    board = sorting.board
    # Motors first: if a later driver fails, homing can still stop them (GPIO keeps its last state).
    opened: dict = {}
    try:
        opened["actuator"] = DcMotor("actuator", *board.actuator_pins)
        opened["belt"] = DcMotor("belt", *board.belt_pins)
        opened["tray"] = HCSR04(*board.tray_pins)
        opened["servos"] = PCA9685(board.i2c_bus, board.pca9685_address)
    except Exception as exc:
        logger.exception("Sorting hardware failed to open")
        return Sorter.unavailable(sorting, f"sorting hardware failed to open: {exc}", **opened)
    return Sorter(sorting, **opened)


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    settings = Settings.from_env()
    sorting = SortingSettings.from_env()
    import uvicorn

    app = create_app(
        camera=CameraCapture(settings.camera_index, settings.frame_width, settings.frame_height),
        engine=ModelEngine(settings.model_path, imgsz=settings.imgsz, conf_threshold=settings.conf_threshold),
        load_cell=HX711LoadCell(
            dout_pin=settings.hx711_dout_pin,
            sck_pin=settings.hx711_sck_pin,
            reference_unit=settings.hx711_reference_unit,
            tare_offset=settings.hx711_tare_offset,
        ),
        sorter=build_sorter(sorting),
        draft_store=DraftStore(settings.draft_db_path),
        settings=settings,
    )
    uvicorn.run(app, host=settings.service_host, port=settings.service_port)


if __name__ == "__main__":
    main()
