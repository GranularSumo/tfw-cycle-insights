import random
from ..config import Config

class NetworkSimulations:
    """This class handles all the network error, and latency logic."""

    def __init__(self):
        self.latency = 0
        self.latency_multiplier = 0
        self._set_cycle_latency_multiplier()

    def _set_cycle_latency_multiplier(self):
        """rolls the dice for a new random latency multiplier."""

        self.latency_multiplier = random.uniform(*Config.LATENCY_MULTIPLIER_RANGE)

    def set_cycle_latency(self):
        """Sets the current cycles latency as a random latency value
        multiplied by the latency multiplier."""

        self.latency = random.uniform(*Config.BASE_REQUEST_LATENCY_RANGE) * self.latency_multiplier

    @staticmethod
    def frame_was_dropped() -> bool:
        """Determine if the frame was dropped based on probability."""

        return random.random() < Config.FRAME_DROP_PROBABILITY

    @staticmethod
    def request_was_bad() -> bool:
        """Determine if the request was malformed based on probability."""

        return random.random() < Config.BAD_REQUEST_PROBABILITY

    def update_new_cycle(self):
        """Starts a new latency cycle."""

        self._set_cycle_latency_multiplier()
