import time
from pathlib import Path
from typing import List

from ..config import Config
from ..utils import NetworkClient
from ..simulation_effects import FrameLoader, NetworkSimulations, CameraHealth

class Camera:
    """Represents a single camera with a live video feed simulation."""

    def __init__(self, station_id: int, camera_id: int,
                 images: List[Path], network_client: NetworkClient):
        self.station_id = station_id
        self.camera_id = camera_id
        self.images = images
        self.network_client = network_client
        self.current_tick = 0

        self.frame_loader = FrameLoader(len(images))
        self.network_simulations = NetworkSimulations()
        self.health = CameraHealth(camera_id, station_id)

    def _send_current_frame(self):
        """Checks to see if the request should succeed, and then
        triggers the frame to be sent in the next request."""

        if not self.health.is_operational():
            return

        current_frame = self.images[self.frame_loader.frame_index]

        try:
            if self.network_simulations.request_was_bad():
                result = self.network_client.send_bad_request()
            else:
                with current_frame.open("rb") as file:
                    files = {"image": (current_frame.name, file, "application/octet-stream")}
                    data = {
                        "stationId": self.station_id,
                        "cameraId": self.camera_id,
                        "sourceType": Config.SOURCE_TYPE
                    }
                    result = self.network_client.send_image(files, data)

                if result:
                    self._log_result(result)

        except Exception as e:
            print(f"Error sending data from camera: {self.camera_id} "
                  f"at station: {self.station_id}: {e}")


    def _log_result(self, result):
        """Prints the result from the previous frame upload in the console."""

        latency_ms = self.network_simulations.latency * 1000
        print(f"Camera: {self.camera_id}, Station: {self.station_id},"
              f" Result: count = {result['count']}"
              f" Timestamp: {result['timestamp']}"
              f" Simulated Latency: {latency_ms:.0f}ms\n")

    def on_tick(self, current_tick: int):
        """Updates the current tick, checks for a malfunction, and
        if the camera is currently malfunctioning,
        checks to see if it should recover."""

        self.current_tick = current_tick
        self.health.check_for_malfunction(current_tick)
        self.health.check_for_recovery(current_tick)

    def force_malfunction(self):
        """Triggers a camera malfunction."""
        if self.health.is_operational():
            self.health.trigger_malfunction(self.current_tick)

    def get_status_summary(self) -> str | None:
        """Returns a summary of the cameras condition."""
        if self.health.is_operational():
            return f"Camera {self.camera_id}: Operational"
        elif self.health.is_malfunctioning():
            return f"Camera {self.camera_id}: Malfunctioning"
        elif self.health.is_recovering():
            return f"Camera {self.camera_id}: Recovering"
        return None

    def run(self):
        """Runs the camera simulation."""

        while True:

            if self.health.is_operational():
                self.network_simulations.set_cycle_latency()

                if not self.network_simulations.frame_was_dropped():
                    time.sleep(self.network_simulations.latency)
                    self._send_current_frame()

                if self.frame_loader.frame_should_update():
                    self.frame_loader.step_frame_index(self.current_tick)
                    self.frame_loader.set_frame_hold(self.current_tick)

                    if self.current_tick == 0:
                        self.network_simulations.update_new_cycle()

            else:
                pass

            time.sleep(1.0 / Config.CCTV_FPS)
