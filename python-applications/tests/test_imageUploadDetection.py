import io
import unittest

from PIL import Image
from fastapi.testclient import TestClient
from unittest.mock import patch, AsyncMock, MagicMock

from ..models.imageUploadDetection import app

class ImageUploadDetectionTest(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_detect_returns_bicycle_count(self):
        img_bytes = io.BytesIO()
        Image.new("RGB", (100,100), color="white")\
             .save(img_bytes, format="JPEG")
        img_bytes.seek(0)

        mock_box = MagicMock()
        mock_box.cls.item.return_value = 1
        mock_result = MagicMock(boxes=[mock_box, mock_box])

        dummy_resp = MagicMock()
        dummy_resp.status_code = 200
        dummy_resp.raise_for_status = MagicMock()  # does nothing

        mock_client = AsyncMock()
        mock_client.__aenter__.return_value = mock_client
        mock_client.post.return_value = dummy_resp

        with patch("models.imageUploadDetection.model", return_value=[mock_result]), \
             patch("models.imageUploadDetection.httpx.AsyncClient", return_value=mock_client):

            response = self.client.post(
                "/detect",
                files={"image": ("test.jpg", img_bytes, "image/jpeg")},
                data={"siteId":"TestSite", "sourceType":"image"}
            )

        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["count"], 2)
        self.assertEqual(data["siteId"], "TestSite")
        self.assertEqual(data["sourceType"], "image")
        self.assertIn("timestamp", data)