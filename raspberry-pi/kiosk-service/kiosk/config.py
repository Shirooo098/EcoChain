import os
from dataclasses import dataclass
from pathlib import Path


def _project_root() -> Path:
    # kiosk-service/kiosk/config.py: raspberry-pi/ (where weights/ sits) is three levels up.
    return Path(__file__).resolve().parents[2]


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


MATERIAL_TYPES = ("aluminum_can", "hdpe", "paper_cup", "pet_bottle", "plastic_cup", "tin_can")


def _pins(env, name: str, default: str) -> tuple[int, int]:
    raw = env.get(name, default)
    try:
        a, b = (int(p) for p in raw.split(","))
    except ValueError:
        raise RuntimeError(f"{name} must be two BCM pin numbers like '{default}', got {raw!r}") from None
    if a == b or not all(0 <= p <= 27 for p in (a, b)):
        raise RuntimeError(f"{name} needs two different BCM pins 0-27, got {raw!r}")
    return a, b


def _seconds(env, name: str, default: str | None) -> float:
    raw = env.get(name, default)
    if raw is None or not raw.strip():
        raise RuntimeError(f"{name} is required (seconds, measured with calibrate.py)")
    try:
        value = float(raw)
    except ValueError:
        raise RuntimeError(f"{name} must be a number of seconds, got {raw!r}") from None
    if not 0 < value <= 60:
        raise RuntimeError(f"{name} must be between 0 and 60 seconds, got {raw!r}")
    return value


def _drop_cm(env) -> float:
    raw = env.get("TRAY_DROP_CM", "2.0")
    try:
        value = float(raw)
    except ValueError:
        raise RuntimeError(f"TRAY_DROP_CM must be a number of centimetres, got {raw!r}") from None
    if not 0 < value < 100:
        raise RuntimeError(f"TRAY_DROP_CM must be between 0 and 100 cm, got {raw!r}")
    return value


@dataclass(frozen=True)
class SortingBoard:
    """Pins and bus settings only: enough to drive hardware before calibration."""

    actuator_pins: tuple[int, int]
    belt_pins: tuple[int, int]
    tray_pins: tuple[int, int]  # HC-SR04 trig, echo
    i2c_bus: int
    pca9685_address: int

    @classmethod
    def from_env(cls, env=None) -> "SortingBoard":
        env = os.environ if env is None else env
        actuator, belt = _pins(env, "ACTUATOR_PINS", "17,27"), _pins(env, "BELT_PINS", "22,23")
        tray = _pins(env, "TRAY_PINS", "24,25")
        if len({*actuator, *belt, *tray}) != 6:
            raise RuntimeError("ACTUATOR_PINS, BELT_PINS and TRAY_PINS must not share a pin")
        # I2C (servo board) and the HX711 load cell already own these pins.
        try:
            reserved = {2, 3, int(env.get("HX711_DOUT_PIN", "5")), int(env.get("HX711_SCK_PIN", "6"))}
        except ValueError:
            raise RuntimeError("HX711_DOUT_PIN and HX711_SCK_PIN must be BCM pin numbers") from None
        if clash := reserved & {*actuator, *belt, *tray}:
            raise RuntimeError(f"Sorting pins {sorted(clash)} are reserved for I2C (2, 3) or the HX711 load cell")
        try:
            return cls(actuator, belt, tray, int(env.get("I2C_BUS", "1")), int(env.get("PCA9685_ADDRESS", "0x40"), 0))
        except ValueError:
            raise RuntimeError("I2C_BUS must be an integer and PCA9685_ADDRESS an integer like 0x40") from None


@dataclass(frozen=True)
class Sweeper:
    channel: int
    rest_us: int
    gate_us: int


def _sweeper(env, material: str) -> Sweeper:
    name = f"SWEEPER_{material.upper()}"
    raw = env.get(name, "")
    try:
        channel, rest_us, gate_us = (int(p) for p in raw.split(","))
    except ValueError:
        raise RuntimeError(f"{name} must be 'channel,rest_us,gate_us' (calibrate with calibrate.py), got {raw!r}") from None
    if not 0 <= channel <= 15 or not all(500 <= us <= 2500 for us in (rest_us, gate_us)):
        raise RuntimeError(f"{name} needs channel 0-15 and pulses 500-2500 us, got {raw!r}")
    return Sweeper(channel, rest_us, gate_us)


@dataclass(frozen=True)
class SortingSettings:
    """Board settings plus calibration; uncalibrated values must never reach hardware."""

    board: SortingBoard
    sweepers: dict[str, Sweeper]
    actuator_push_s: float
    actuator_retract_s: float
    belt_run_s: float  # from belt start until an undiverted item reaches the Fallback Tray
    tray_drop_cm: float  # tray distance shrinking by more than this means an item landed there

    @classmethod
    def from_env(cls, env=None) -> "SortingSettings":
        env = os.environ if env is None else env
        sweepers = {material: _sweeper(env, material) for material in MATERIAL_TYPES}
        channels = [s.channel for s in sweepers.values()]
        if len(set(channels)) != len(channels):
            raise RuntimeError(f"SWEEPER_* channels must be unique, got {sorted(channels)}")
        push_s, belt_run_s = _seconds(env, "ACTUATOR_PUSH_S", "2.0"), _seconds(env, "BELT_RUN_S", None)
        if belt_run_s <= push_s:
            raise RuntimeError("BELT_RUN_S counts from belt start and must exceed ACTUATOR_PUSH_S, or items stop mid-belt")
        return cls(
            board=SortingBoard.from_env(env),
            sweepers=sweepers,
            actuator_push_s=push_s,
            actuator_retract_s=_seconds(env, "ACTUATOR_RETRACT_S", "2.0"),
            belt_run_s=belt_run_s,
            tray_drop_cm=_drop_cm(env),
        )
