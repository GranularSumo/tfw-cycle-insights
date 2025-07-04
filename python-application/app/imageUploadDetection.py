from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from ultralytics import YOLO
from PIL import Image
from datetime import datetime, timezone

import io

app = FastAPI()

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


@app.post("/detect")
async def detect_bicycles(
        image: UploadFile = File(...),
        siteId: str = Form(...),
        sourceType: str = Form(...)
):
    try:
        """
        The following ensures the uploaded images are in RGB format
        (as YOLOv8 expects this)
        """
        img = Image.open(io.BytesIO(await image.read())).convert("RGB")

        results = model(img)[0]

        """
        Filters only the boxes where the predicted class ID is 1,
        which corresponds to “bicycle” in COCO.
        """
        bicycles = [box for box in results.boxes if int(box.cls.item()) == 1]

        return JSONResponse(content={
            "count": len(bicycles),
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "siteId": siteId,
            "sourceType": sourceType
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e
