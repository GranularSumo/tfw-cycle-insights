import time
from itertools import product
from typing import List

import cv2
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from pydantic import BaseModel
from ultralytics import YOLO
from PIL import Image
import io

CONF = [0.5, 0.6, 0.7]
IOU = [0.85, 0.9, 0.95]
SIZE = [640, 960, 1280, 1600]


model = YOLO('../yolo11x.pt')
bicycle_id = [i for i, n in model.names.items() if n == 'bicycle'][0]

def apply_clahe(image):
    lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(4,4))
    l_eq = clahe.apply(l)
    lab_eq = cv2.merge((l_eq, a, b))
    img_clahe = cv2.cvtColor(lab_eq, cv2.COLOR_Lab2LBGR)
    return img_clahe


def calibrate(
        images,
        ref_counts,
):
    best_combo = None
    best_mean = float("inf")
    best_std = float("inf")
    best_time = float("inf")

    for thresh, overlap, size, in product(CONF, IOU, SIZE):
        errors = []
        start = time.time()

        for img, ref in zip(images, ref_counts):

            results = model(img, conf=thresh, iou=overlap, imgsz=size, classes=[bicycle_id], device='cpu')

            count = sum(len(result.boxes) for result in results)

            errors.append(abs(ref - count))

        elapsed = time.time() - start
        mean_err = sum(errors) / len(errors)
        std_err = (sum((e - mean_err) ** 2 for e in errors) / len(errors)) ** 0.5

        is_better = (
            (mean_err < best_mean) or
            (mean_err == best_mean and std_err < best_std) or
            (mean_err == best_mean and std_err == best_std and elapsed < best_time)
        )

        if is_better:
            best_mean, best_std, best_time = mean_err, std_err, elapsed
            best_combo = (thresh, overlap, size)

    return best_combo, best_mean, best_std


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


app = FastAPI()


@app.post("/calibrate", response_model=CalibrationResponse)
async def calibrate_endpoint(
        images: List[UploadFile] = File(...),
        reference_values: List[int] = Form(...)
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

    best, mean_err, std_err = calibrate(imgs, reference_values)
    thresh, overlap, size = best

    exact = 0
    closeness_scores = []
    total = len(images)
    total_difference = 0

    for img, ref in zip(imgs, reference_values):
        results = model(img, conf=thresh, iou=overlap, imgsz=size, classes=[bicycle_id])
        pred = sum(len(r.boxes) for r in results)

        if pred == ref:
            exact += 1
        else:
            total_difference += pred - ref

        if ref > 0:
            score = max(0.0, (ref - abs(pred - ref)) / ref)
        else:
            score = 1.0 if pred == 0 else 0.0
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
