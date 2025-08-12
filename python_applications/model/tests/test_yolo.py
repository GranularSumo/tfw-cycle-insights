import io
import unittest

from PIL import Image
from fastapi.testclient import TestClient
from unittest.mock import patch, AsyncMock, MagicMock

from .. import yolo
from ..yolo import app

class YoloTest(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_detect_returns_bicycle_count_and_camera_id(self):
        img_bytes = io.BytesIO()
        Image.new("RGB", (100, 100), color="white").save(img_bytes, format="JPEG")
        img_bytes.seek(0)

        mock_box = MagicMock()
        mock_box.cls.item.return_value = 1
        mock_result = MagicMock(boxes=[mock_box, mock_box])

        dummy_resp = MagicMock()
        dummy_resp.status_code = 200
        dummy_resp.raise_for_status = MagicMock()

        mock_client = AsyncMock()
        mock_client.__aenter__.return_value = mock_client
        mock_client.post.return_value = dummy_resp

        with patch.object(yolo, "model", return_value=[mock_result]), \
                patch.object(yolo.httpx, "AsyncClient", return_value=mock_client):

            response = self.client.post(
                "/detect",
                files={"image": ("test.jpg", img_bytes, "image/jpeg")},
                data={
                    "cameraId": "123",
                    "conf": "0.5",
                    "iou": "0.95",
                    "imgsz": "1234",
                },
            )

        self.assertEqual(response.status_code, 200)
        data = response.json()

        self.assertEqual(data.get("count"), 2)
        self.assertEqual(data.get("cameraId"), 123)
        self.assertIn("timestamp", data)

    def test_detect_missing_conf_returns_422(self):
        img_bytes = io.BytesIO()
        Image.new("RGB", (50, 50), color="black").save(img_bytes, format="JPEG")
        img_bytes.seek(0)

        response = self.client.post(
            "/detect",
            files={"image": ("img.jpg", img_bytes, "image/jpeg")},
            data={
                "cameraId": "1",
                "iou": "0.5",
                "imgsz": "640",
            },
        )

        self.assertEqual(response.status_code, 422)
        error_json = response.json()
        self.assertTrue(any(
            err.get("loc")[-1] == "conf" for err in error_json.get("detail", [])
        ))

    def test_detect_passes_conf_iou_imgsz_to_model(self):
        img_bytes = io.BytesIO()
        Image.new("RGB", (60, 60), color="gray").save(img_bytes, format="JPEG")
        img_bytes.seek(0)

        mock_box = MagicMock()
        mock_box.cls.item.return_value = 1
        mock_result = MagicMock(boxes=[mock_box])

        dummy_resp = MagicMock(status_code=200)
        dummy_resp.raise_for_status = MagicMock()
        mock_client = AsyncMock()
        mock_client.__aenter__.return_value = mock_client
        mock_client.post.return_value = dummy_resp

        with patch.object(yolo.httpx, "AsyncClient", return_value=mock_client), \
                patch.object(yolo, "model") as mock_model:
            mock_model.return_value = [mock_result]

            test_conf = 0.75
            test_iou = 0.85
            test_imgsz = 321

            response = self.client.post(
                "/detect",
                files={"image": ("img2.jpg", img_bytes, "image/jpeg")},
                data={
                    "cameraId": "5",
                    "conf": str(test_conf),
                    "iou": str(test_iou),
                    "imgsz": str(test_imgsz),
                },
            )

        self.assertEqual(response.status_code, 200)

        mock_model.assert_called_once()
        _, called_kwargs = mock_model.call_args
        self.assertEqual(called_kwargs.get("conf"), test_conf)
        self.assertEqual(called_kwargs.get("iou"), test_iou)
        self.assertEqual(called_kwargs.get("imgsz"), test_imgsz)
