import random
from typing import List
from ..config import Config

class MalfunctionCoordinator:
    """Simulates multi camera malfunction events."""

    def __init__(self):
        self.last_burst_tick = 0
        self.burst_cooldown = 50

    def check_for_malfunction_burst(self, current_tick: int, cameras: List) -> List:
        cameras_to_malfunction = []

        if current_tick - self.last_burst_tick > self.burst_cooldown:
            if random.random() < Config.MALFUNCTION_BURST_PROBABILITY:
                num_cameras = random.randint(2, min(4, len(cameras)))
                operational_cameras = [cam for cam in cameras if cam.health.is_operational()]

                if len(operational_cameras) >= num_cameras:
                    cameras_to_malfunction = random.sample(operational_cameras, num_cameras)
                    self.last_burst_tick = current_tick

                    camera_ids = [cam.camera_id for cam in cameras_to_malfunction]
                    print(f"Malfunction burst event: Cameras {camera_ids} affected.")

        return cameras_to_malfunction