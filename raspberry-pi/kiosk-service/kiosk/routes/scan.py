"""Health, live classification and load-cell routes polled by the kiosk UI."""
from fastapi import FastAPI, HTTPException

from kiosk.detection import ModelEngine
from kiosk.hardware.camera import CameraCapture, to_rgb_array
from kiosk.hardware.gpio import IS_ON_PI
from kiosk.hardware.loadcell import HX711LoadCell
from kiosk.routes.guards import refuse_if_out_of_service
from kiosk.sorting import Sorter


def register_scan_routes(app: FastAPI, camera: CameraCapture, engine: ModelEngine, load_cell: HX711LoadCell, sorter: Sorter) -> None:
    @app.get("/health")
    def health() -> dict:
        return {
            "status": "ok",
            "camera_open": camera.is_open(),
            "model_loaded": engine.session is not None,
            "on_pi": IS_ON_PI,
            "out_of_service": sorter.out_of_service,
        }

    @app.get("/scan/current")
    def scan_current() -> dict:
        """Capture a frame and classify it; polled by the kiosk UI (~200ms)."""
        refuse_if_out_of_service(sorter)
        if not camera.is_open():
            raise HTTPException(status_code=503, detail="Camera is not available.")
        try:
            frame_bgr = camera.read()
        except RuntimeError as exc:
            raise HTTPException(status_code=503, detail=str(exc))

        detection = engine.predict(to_rgb_array(frame_bgr))
        if detection is None:
            return {"status": "no_detection"}
        return {
            "status": "detected",
            "class_name": detection.class_name,
            "confidence": detection.confidence,
        }

    @app.get("/weight/current")
    def weight_current() -> dict:
        """Read the live load cell value in grams."""
        try:
            grams = load_cell.record(load_cell.read_grams())
        except Exception as exc:
            raise HTTPException(status_code=503, detail=f"Load cell unavailable: {exc}")
        return {
            "status": "success",
            "weight_grams": round(grams, 1),
            "stable": load_cell.is_stable(),
        }

    @app.post("/weight/tare")
    def weight_tare() -> dict:
        offset = load_cell.tare()
        if offset is None:
            return {"status": "skipped", "reason": "tare requires Raspberry Pi hardware"}
        return {"status": "success", "tare_offset": offset}
