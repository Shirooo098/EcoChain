import os
from dataclasses import dataclass
from pathlib import Path


def _project_root() -> Path:
    # kiosk-service/ lives one level below raspberry-pi/, where weights/ sits.
    return Path(__file__).resolve().parent.parent


@dataclass(frozen=True)
class Settings:
    """Environment-driven runtime configuration for the Pi kiosk service."""

    model_path: str
    camera_index: int
    frame_width: int
    frame_height: int
    imgsz: int
    conf_threshold: float
    service_host: str
    service_port: int

    # HX711 load cell wiring (BCM pin numbers) and calibration
    hx711_dout_pin: int
    hx711_sck_pin: int
    hx711_reference_unit: float  # raw counts per gram
    hx711_tare_offset: int       # raw reading subtracted before scaling
    hx711_stable_band_grams: float
    draft_db_path: str = "kiosk-drafts.sqlite3"
    backend_url: str = ""
    kiosk_id: str = ""
    kiosk_api_key: str = ""

    @classmethod
    def from_env(cls) -> "Settings":
        root = _project_root()
        backend_url = os.environ.get("ECOCHAIN_BACKEND_URL", "").strip()
        kiosk_id = os.environ.get("KIOSK_ID", "").strip()
        kiosk_api_key = os.environ.get("KIOSK_API_KEY", "").strip()
        draft_db_path = os.environ.get("KIOSK_DRAFT_DB", "").strip()
        if not backend_url or not kiosk_id or not kiosk_api_key or not draft_db_path:
            raise RuntimeError("ECOCHAIN_BACKEND_URL, KIOSK_ID, KIOSK_API_KEY, and KIOSK_DRAFT_DB are required")
        db_parent = Path(draft_db_path).expanduser().resolve().parent
        if not db_parent.exists() or not os.access(db_parent, os.W_OK):
            raise RuntimeError("KIOSK_DRAFT_DB must point to a writable path")
        return cls(
            model_path=os.environ.get("KIOSK_MODEL_PATH", str(root / "weights" / "best_int8.onnx")),
            camera_index=int(os.environ.get("KIOSK_CAMERA_INDEX", "0")),
            frame_width=int(os.environ.get("KIOSK_FRAME_WIDTH", "640")),
            frame_height=int(os.environ.get("KIOSK_FRAME_HEIGHT", "480")),
            imgsz=int(os.environ.get("KIOSK_IMGSZ", "320")),
            conf_threshold=float(os.environ.get("KIOSK_CONF_THRESHOLD", "0.25")),
            service_host=os.environ.get("KIOSK_SERVICE_HOST", "127.0.0.1"),
            service_port=int(os.environ.get("KIOSK_SERVICE_PORT", "8000")),
            hx711_dout_pin=int(os.environ.get("HX711_DOUT_PIN", "5")),
            hx711_sck_pin=int(os.environ.get("HX711_SCK_PIN", "6")),
            hx711_reference_unit=float(os.environ.get("HX711_REFERENCE_UNIT", "430.0")),
            hx711_tare_offset=int(os.environ.get("HX711_TARE_OFFSET", "0")),
            hx711_stable_band_grams=float(os.environ.get("HX711_STABLE_BAND_GRAMS", "2.0")),
            draft_db_path=draft_db_path,
            backend_url=backend_url,
            kiosk_id=kiosk_id,
            kiosk_api_key=kiosk_api_key,
        )
