import os

from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from ultralytics import YOLO
from PIL import Image
from datetime import datetime, timezone
import httpx
import io

app = FastAPI()
BACKEND_HOST = os.getenv('BACKEND_HOST', 'localhost')

app.add_middleware(
    CORSMiddleware,
    allow_origins=[f"http://{BACKEND_HOST}:8080", "http://localhost:8080"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = YOLO("yolo11x.pt")

SPRING_UPLOAD_URL = f"http://{BACKEND_HOST}:8080/api/upload"

@app.post("/detect")
async def detect_bicycles(
    image: UploadFile = File(...),
    cameraId: int = Form(...),
    conf: float = Form(...),
    iou: float = Form(...),
    imgsz: int = Form(...)
):
    try:
        img = Image.open(io.BytesIO(await image.read())).convert("RGB")
        results = model(img, conf=conf, iou=iou, imgsz=imgsz)[0]
        bicycles = [b for b in results.boxes if int(b.cls.item()) == 1]

        payload = {
            "count": len(bicycles),
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "cameraId": cameraId,
        }

        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                SPRING_UPLOAD_URL, json=payload)
            resp.raise_for_status()

        return JSONResponse(content=payload)

    except httpx.HTTPError as http_err:
        raise HTTPException(status_code=502, detail=f"Failed to submit to server: {http_err}") from http_err
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e




