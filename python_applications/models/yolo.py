from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from ultralytics import YOLO
from PIL import Image
from datetime import datetime, timezone
import httpx
import numpy as np


import io

app = FastAPI()

THRESHOLD_SWEEP_RANGE = np.round(np.arange(0.05, 1.0 + 0.05, 0.05), 2)

"""
The following allows making HTTP requests to this FastAPI server
through the spring boot servers
"""
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080"],
    allow_methods=["*"],
    allow_headers=["*"],
)
# Or alternatively yolov8n.pt for slightly faster detection
model = YOLO("../yolov8x.pt")

SPRING_UPLOAD_URL = "http://localhost:8080/api/upload"

@app.post("/detect")
async def detect_bicycles(
    image: UploadFile = File(...),
    #siteId: str = Form(...),
    cameraId: str = Form(...),
    sourceType: str = Form(...)
):
    try:
        img = Image.open(io.BytesIO(await image.read())).convert("RGB")
        results = model(img)[0]
        bicycles = [b for b in results.boxes if int(b.cls.item()) == 1]

        payload = {
            "count": len(bicycles),
            "timestamp": datetime.now(timezone.utc).isoformat(),
            #"siteId": siteId,
            "cameraId": cameraId,
            "sourceType": sourceType,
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


@app.post("/calibrate")
async def calibrate_camera(
        image: UploadFile = File(...),
        referenceValue: int = Form(...)
):


    img = Image.open(io.BytesIO(await image.read())).convert("RGB")
    error_results = []

    for conf in THRESHOLD_SWEEP_RANGE:
        for iou in THRESHOLD_SWEEP_RANGE:
            results = model(img, conf=conf, iou=iou)[0]
            bicycles = [b for b in results.boxes if int(b.cls.item()) == 1]
            count = len(bicycles)
            error_distance = abs(referenceValue - count)

            error_results.append({
                "conf": round(float(conf), 2),
                "iou": round(float(conf), 2),
                "error": error_distance
            })


    return JSONResponse(content={"errorDistances": error_results})

