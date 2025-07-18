import random
from typing import List
from ..config import Config

class MalfunctionCoordinator:
    """Simulates multi camera malfunction events."""

    def __init__(self):
        self.last_burst_tick = 0
        self.burst_cooldown = 50

    def check_for_malfunction_burst(self, current_tick: int, cameras: List) -> List:
        """Checks if a malfunction burst should happen, if it does
        return a list of the affected cameras."""

        cameras_to_malfunction = []

        if current_tick - self.last_burst_tick <= self.burst_cooldown:
            return []

        if random.random() < Config.MALFUNCTION_BURST_PROBABILITY:
            operational = [cam for cam in cameras if cam.health.is_operational()]
            if len(operational) < 2:
                return []

            max_burst = min(4, len(cameras))
            num_cameras = random.randint(2, max_burst)

            burst = random.sample(operational, num_cameras)
            self.last_burst_tick = current_tick
            ids = [camera.camera_id for camera in burst]
            print(f"Malfunction burst event: Cameras {ids} affected.")
            return burst

        return []