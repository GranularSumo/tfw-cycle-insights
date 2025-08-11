import io
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from python_applications.camera_calibrator import yolo_camera_calibrator as calibration


class DummyResult:
    def __init__(self, count):
        self.boxes = [None] * count

@pytest.fixture(autouse=True)
def patch_model_and_parameters(monkeypatch):
    monkeypatch.setattr(calibration, 'CONF', [0.5])
    monkeypatch.setattr(calibration, 'IOU', [0.85])
    monkeypatch.setattr(calibration, 'SIZE', [640])

    class DummyModel:
        def __call__(self, img, conf, iou, imgsz, classes, device='cpu'):
            ref = getattr(img, 'ref_count', 0)
            return [DummyResult(ref)]
    dummy_model = DummyModel()
    monkeypatch.setattr(calibration, 'model', dummy_model)

    yield

def make_image(ref_count):
    img = Image.new('RGB', (10, 10), color='white')
    img.ref_count = ref_count
    return img

def test_calibrate_perfect_counts():
    ref_counts = [1, 2, 3]
    images = [make_image(r) for r in ref_counts]

    best_combo, mean_err, std_err, best_predictions = calibration.calibrate(images, ref_counts)

    assert mean_err == 0
    assert std_err == 0
    assert best_combo == (0.5, 0.85, 640)
    assert best_predictions == ref_counts

def test_calibrate_minimizes_error(monkeypatch):
    monkeypatch.setattr(calibration, 'IOU', [0.85])
    monkeypatch.setattr(calibration, 'SIZE', [640])

    def fake_model(img, conf, iou, imgsz, classes, device='cpu'):
        ref = getattr(img, 'ref_count', 0)
        count = ref if conf == 0.5 else 0
        return [DummyResult(count)]

    monkeypatch.setattr(calibration, 'model', fake_model)

    ref_counts = [2, 2]
    images = [make_image(r) for r in ref_counts]

    best_combo, mean_err, std_err, best_predictions = calibration.calibrate(images, ref_counts)

    assert best_combo[0] == 0.5
    assert mean_err == 0
    assert std_err == 0

client = TestClient(calibration.app)

def image_file(ref_count):
    img = Image.new('RGB', (10, 10), 'white')
    buf = io.BytesIO()
    img.save(buf, format='JPEG')
    buf.seek(0)
    return ('images', ('img.jpg', buf, 'image/jpeg'))

def test_calibrate_endpoint_success(monkeypatch):
    def fake_calibrate(images, refs):
        return (0.5, 0.85, 640), 0.0, 0.0, [2, 3]
    monkeypatch.setattr(calibration, 'calibrate', fake_calibrate)

    files = [image_file(2), image_file(3)]
    data = {'reference_values': ['2', '3']}

    response = client.post('/calibrate', files=files, data=data)
    assert response.status_code == 200
    json_data = response.json()
    assert json_data['threshold'] == 0.5
    assert json_data['iou'] == 0.85
    assert json_data['imgsz'] == 640
    assert json_data['meanError'] == 0.0
    assert json_data['stdError'] == 0.0
    assert json_data['totalImages'] == 2

def test_calibrate_endpoint_mismatch():
    files = [image_file(1)]
    data = {'reference_values': ['1', '2']}
    response = client.post('/calibrate', files=files, data=data)
    assert response.status_code == 400
    assert 'must match' in response.text
