import unittest
from fastapi.testclient import TestClient
from unittest.mock import patch, MagicMock
from app.imageUploadDetection import app
from PIL import Image
import io


class ImageUploadDetectionTest(unittest.TestCase):

    def setUp(self):
        self.client = TestClient(app)

    def test_detect_returns_bicycle_count(self):
        # Creates a simple in-memory image
        img_bytes = io.BytesIO()
        img = Image.new("RGB", (100, 100), color="white")
        img.save(img_bytes, format="JPEG")
        img_bytes.seek(0)

        # Mocks YOLO output with 2 "bicycle" detections (class_id = 1)
        mock_box = MagicMock()
        mock_box.cls.item.return_value = 1
        mock_result = MagicMock()
        mock_result.boxes = [mock_box, mock_box]

        with patch("app.imageUploadDetection.model") as mock_model:
            mock_model.return_value = [mock_result]

            response = self.client.post(
                "/detect",
                files={"image": ("test.jpg", img_bytes, "image/jpeg")},
                data={"siteId": "TestSite", "sourceType": "image"}
            )

        self.assertEqual(response.status_code, 200)
        json = response.json()
        self.assertEqual(json["count"], 2)
        self.assertEqual(json["siteId"], "TestSite")
        self.assertEqual(json["sourceType"], "image")
        self.assertIn("timestamp", json)


if __name__ == '__main__':
    unittest.main()
