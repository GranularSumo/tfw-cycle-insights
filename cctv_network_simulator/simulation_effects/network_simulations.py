import random
from ..config import Config

class NetworkSimulations:
    def __init__(self):
        self.latency = 0
        self.latency_multiplier = 0
        self._set_cycle_latency_multiplier()

    def _set_cycle_latency_multiplier(self):
        self.latency_multiplier = random.uniform(*Config.LATENCY_MULTIPLIER_RANGE)

    def set_cycle_latency(self):
        self.latency = random.uniform(*Config.BASE_REQUEST_LATENCY_RANGE) * self.latency_multiplier

    @staticmethod
    def frame_was_dropped() -> bool:
        return random.random() < Config.FRAME_DROP_PROBABILITY

    @staticmethod
    def request_was_bad() -> bool:
        return random.random() < Config.BAD_REQUEST_PROBABILITY

    def update_new_cycle(self):
        self._set_cycle_latency_multiplier()
