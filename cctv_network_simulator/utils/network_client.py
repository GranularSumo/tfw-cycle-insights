import requests
import json
from typing import Dict, List, Any, Optional


class NetworkClient:
    """This class is responsible for sending the network requests."""

    def __init__(self, upload_url: str, stations_url: str, max_timeout: int):
        self.upload_url = upload_url
        self.stations_url = stations_url
        self.max_timeout = max_timeout

    def get_stations(self) -> List[Dict[str, Any]]:
        """Fetch the list of stations from the server, returns an empty list on failure."""

        try:
            response = requests.get(self.stations_url)
            response.raise_for_status()
            return json.loads(response.content)
        except Exception as e:
            print(f"Error fetching stations: {e}")
            return []

    def send_image(self, files: Dict, data: Dict) -> Optional[Dict]:
        """Send the image file and metadata to the upload endpoint. returns the server response."""

        try:
            response = requests.post(self.upload_url, files=files, data=data, timeout=self.max_timeout)
            response.raise_for_status()
            return json.loads(response.content)
        except Exception as e:
            print(f"Error sending image: {e}")
            return None

    def send_bad_request(self) -> Optional[Dict]:
        """Simulate a malformed request to the upload endpoint, returns the server response."""

        try:
            response = requests.post(self.upload_url, data="bad data", timeout=self.max_timeout)
            response.raise_for_status()
            return response.json()

        except Exception as e:
            print(f"Simulated Error from bad request: {e}\n")
            return None
