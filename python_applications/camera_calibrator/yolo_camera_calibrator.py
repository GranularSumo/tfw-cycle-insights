import os
import time
from itertools import product
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from pydantic import BaseModel
from starlette.middleware.cors import CORSMiddleware
from ultralytics import YOLO
from PIL import Image
import io
# Conf and Iou are ordered weird because it can sometimes speed up the calibration,
# The middle values generally have less edge cases so it's better to check them first
# so that we can stop early if we find a perfect value.
CONF = [0.6, 0.5, 0.7]
IOU = [0.9, 0.95, 0.85]
# Size is ordered normally because the smaller values are always faster to run.
SIZE = [640, 960, 1280, 1600]

app = FastAPI()

BACKEND_HOST = os.getenv('BACKEND_HOST', 'localhost')


app.add_middleware(
    CORSMiddleware,
    allow_origins=[f"http://{BACKEND_HOST}:8080", "http://localhost:8080"],
    allow_methods=["*"],
    allow_headers=["*"],
)


model = YOLO('yolo11x.pt')
bicycle_id = [i for i, n in model.names.items() if n == 'bicycle'][0]

# Runs through the parameter combinations on each image and finds the best combination
def calibrate(images, ref_counts):
    if not images or not ref_counts:
        return None, float("inf"), float("inf"), []

    best_combo = None
    best_mean = float("inf")
    best_std = float("inf")
    best_time = float("inf")
    best_predictions = []

    for thresh, overlap, size, in product(CONF, IOU, SIZE):
        start = time.time()
        errors = []
        predictions = []

        for img, ref in zip(images, ref_counts):

            results = model(img, conf=thresh, iou=overlap, imgsz=size, classes=[bicycle_id], device='cpu')

            count = sum(len(result.boxes) for result in results)
            predictions.append(count)

            errors.append(abs(ref - count))

        elapsed = time.time() - start
        mean_err = sum(errors) / len(errors)
        std_err = (sum((e - mean_err) ** 2 for e in errors) / len(errors)) ** 0.5

        if mean_err == 0:
            best_mean, best_std, best_time = mean_err, std_err, elapsed
            best_combo = (thresh, overlap, size)
            best_predictions = predictions
            break

        is_better = (
            (mean_err < best_mean) or
            (mean_err == best_mean and std_err < best_std) or
            (mean_err == best_mean and std_err == best_std and elapsed < best_time)
        )

        if is_better:
            best_mean, best_std, best_time = mean_err, std_err, elapsed
            best_combo = (thresh, overlap, size)
            best_predictions = predictions

    if best_combo is None:
        return None, float("inf"), float("inf"), []

    return best_combo, best_mean, best_std, best_predictions


class CalibrationResponse(BaseModel):
    threshold: float
    iou: float
    imgsz: int
    meanError: float
    stdError: float
    exactMatches: int
    totalImages: int
    countAccuracy: float
    difference: int


@app.post("/calibrate", response_model=CalibrationResponse)
async def calibrate_endpoint(
        images: list[UploadFile] = File(...),
        reference_values: list[int] = Form(...)
):
    if len(images) != len(reference_values):
        raise HTTPException(
            status_code=400,
            detail="Number of images and reference values must match."
        )

    imgs = []
    for image in images:
        img = Image.open(io.BytesIO(await image.read())).convert("RGB")
        imgs.append(img)

    best, mean_err, std_err, predictions = calibrate(imgs, reference_values)

    if best is None:
        raise HTTPException(
            status_code=500,
            detail="Calibration failed - no valid parameter combinations found."
        )

    thresh, overlap, size = best

    exact = 0
    closeness_scores = []
    total = len(images)
    total_difference = 0

    for pred, ref in zip(predictions, reference_values):
        if pred == ref:
            exact += 1
        else:
            total_difference += pred - ref

        score = max(0.0, (ref - abs(pred - ref)) / ref) if ref > 0 else 1.0 if pred == 0 else 0.0
        closeness_scores.append(score)

    count_accuracy = sum(closeness_scores) / total * 100.0


    return CalibrationResponse(
        threshold=thresh,
        iou=overlap,
        imgsz=size,
        meanError=mean_err,
        stdError=std_err,
        exactMatches=exact,
        totalImages=total,
        countAccuracy=count_accuracy,
        difference=total_difference
    )
