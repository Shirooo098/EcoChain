"""FastAPI app factory: dependency-injected so tests drive it with fake hardware."""
import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

from kiosk.config import Settings
from kiosk.detection import ModelEngine
from kiosk.draft_store import DraftStore
from kiosk.hardware.camera import CameraCapture
from kiosk.hardware.loadcell import HX711LoadCell
from kiosk.retry_worker import retry_pending
from kiosk.routes.auth import register_auth_routes
from kiosk.routes.drafts import register_draft_routes
from kiosk.routes.guards import local_auth
from kiosk.routes.scan import register_scan_routes
from kiosk.routes.sort import register_sort_routes
from kiosk.sorting import Sorter

logger = logging.getLogger(__name__)


def create_app(camera: CameraCapture, engine: ModelEngine, load_cell: HX711LoadCell, sorter: Sorter, draft_store: DraftStore | None = None, settings: Settings | None = None) -> FastAPI:
    store = draft_store or DraftStore(":memory:")

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        await asyncio.to_thread(sorter.home)
        for draft_id in store.complete_abandoned():
            logger.warning("Completed abandoned draft %s left active by a previous run", draft_id)
        engine.load_model()
        try:
            camera.start()
        except RuntimeError as exc:
            logger.warning("Camera unavailable at boot: %s", exc)
        retry_task = asyncio.create_task(retry_pending(store, settings)) if settings is not None else None
        yield
        if retry_task is not None:
            retry_task.cancel()
            try:
                await retry_task
            except asyncio.CancelledError:
                pass
        await asyncio.to_thread(sorter.park)
        camera.release()

    app = FastAPI(title="EcoLekta Kiosk Service", version="1.0.0", lifespan=lifespan)
    register_scan_routes(app, camera, engine, load_cell, sorter)
    register_auth_routes(app, store, sorter, settings)
    register_draft_routes(app, store, sorter, settings)
    register_sort_routes(app, store, sorter, local_auth)
    return app
