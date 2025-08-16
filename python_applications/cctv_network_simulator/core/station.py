import random
import threading
import time
from pathlib import Path

from ..utils import NetworkClient
from ..simulation_effects import MalfunctionCoordinator
from .scheduler import Scheduler
from .camera import Camera


class Station:
    """Represents a single station with multiple camera feeds"""

    def __init__(self, station_details: dict, images: list[Path],
                 scheduler: Scheduler, network_client: NetworkClient):
        self.station_id = station_details['id']
        self.camera_ids = station_details['cameraIds']
        self.cameras = []
        self.malfunction_coordinator = MalfunctionCoordinator()

        for id in self.camera_ids:
            camera = Camera(self.station_id, int(id), images, network_client)
            self.cameras.append(camera)
            scheduler.subscribe(camera.on_tick)

        scheduler.subscribe(self.on_tick)

    def on_tick(self, current_tick: int):
        """triggers logic to check if a malfunction burst should happen at this station.
        If a malfunction burst is happening, then it triggers malfunctions on the
        associated cameras."""

        cameras_to_malfunction = (self.malfunction_coordinator
                                  .check_for_malfunction_burst(current_tick, self.cameras))

        for camera in cameras_to_malfunction:
            camera.force_malfunction()

    def get_station_health_summary(self) -> dict:
        """Returns a summary of which cameras in this station are operational."""

        total_cameras = len(self.cameras)
        operational = sum(1 for cam in self.cameras if cam.health.is_operational())
        malfunctioning = sum(1 for cam in self.cameras if cam.health.is_malfunctioning())
        recovering = sum(1 for cam in self.cameras if cam.health.is_recovering())

        return {
            "station_id": self.station_id,
            "total_cameras": total_cameras,
            "operational": operational,
            "malfunctioning": malfunctioning,
            "recovering": recovering,
            "operational_percentage": (operational / total_cameras) * 100 if total_cameras > 0 else 0
        }

    def start_cameras(self):
        """Starts all the cameras in separate threads."""

        for camera in self.cameras:
            delay = random.uniform(0.05, 0.5)

            def start_camera_with_delay(cam, delay_time):
                time.sleep(delay_time)
                cam.run()

            thread = threading.Thread(
                target=start_camera_with_delay,
                args=(camera, delay),
                daemon=True
            )
            thread.start()


class StationManager:
    """This class is responsible for determining which
    stations actually have cameras."""

    def __init__(self, network_client: NetworkClient, ):
        self.network_client = network_client

    def get_stations_with_cameras(self) -> list[dict]:
        """Returns a list of stations that have cameras associated with them."""

        all_stations = self.network_client.get_stations()
        stations_with_cameras = []

        for station in all_stations:
            if station["cameraIds"] != '':
                stations_with_cameras.append(station)

        return stations_with_cameras
