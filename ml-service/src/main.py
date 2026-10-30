from contextlib import asynccontextmanager
import io
from typing import Any, AsyncGenerator, Dict
from PIL import Image
from fastapi import Depends, FastAPI, File, HTTPException, UploadFile, status
from .model_engine import engine
from .security import verify_api_key


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Lifespan event handler to initialize and warm-load the ONNX runtime model at server boot."""
    engine.load_model()
    yield
    # Cleanup resources on shutdown if necessary


app = FastAPI(title="EcoLekta ML Service", lifespan=lifespan)


@app.get("/health", tags=["Monitoring"])
async def health_check() -> Dict[str, Any]:
    """Unauthenticated health monitoring route verifying uptime and model loading readiness."""
    return {
        "status": "ok",
        "model_loaded": engine.is_loaded,
    }


@app.post("/predict", tags=["Inference"], dependencies=[Depends(verify_api_key)])
async def predict_image(file: UploadFile = File(...)) -> Dict[str, Any]:
    """Secure endpoint accepting image payloads for YOLOv11 recyclable item detection."""
    try:
        content = await file.read()
        img = Image.open(io.BytesIO(content))
        img.verify()  # Validate image stream integrity without executing model pipelines on malformed input
        
        # Reopen and convert verified image to RGB for inference engine
        img = Image.open(io.BytesIO(content)).convert("RGB")
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or unreadable image payload",
        )

    return engine.predict(img)
