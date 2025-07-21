from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import Image
from rfdetr import RFDETRBase
from rfdetr.util.coco_classes import COCO_CLASSES
from datetime import datetime, timezone
import torch
import httpx
import io

from config import Config

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=Config.ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

device = "cuda" if torch.cuda.is_available() else "cpu"
print(device)

# There is also RFDETRLarge but the file size is much bigger and from my testing it didn't make a huge difference.
model = RFDETRBase(device=device)

@app.post("/detect")
async def detect_bicycles(
        image: UploadFile = File(...),
        # siteId: str = Form(...),
        cameraId: str = Form(...),
        sourceType: str = Form(...)
):
    try:
        img = Image.open(io.BytesIO(await image.read())).convert("RGB")
        # changing the threshold value made a big difference. we should definitely make a way to tune this per camera.
        results = model.predict(img, threshold=0.5)
        bicycle_count = sum(1 for cid in results.class_id if COCO_CLASSES[cid].lower() == "bicycle")

        payload = {
            "count": bicycle_count,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "cameraId": cameraId,
            "sourceType": sourceType
        }

        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                Config.SPRING_UPLOAD_URL, json=payload)
            resp.raise_for_status()

        return JSONResponse(content=payload)


    except httpx.HTTPError as http_err:
        raise HTTPException(status_code=502, detail=f"Failed to submit to server: {http_err}") from http_err
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e



