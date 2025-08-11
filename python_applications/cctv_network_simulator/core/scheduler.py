import time
from typing import Callable

class Scheduler:
    """Handles time in the simulator, updates all the components that
    subscribe to it every tick.
    """
    def __init__(self, ticks_per_cycle: int, seconds_per_tick: float):
        self.lifecycle = ticks_per_cycle - 1
        self.seconds_per_tick = seconds_per_tick
        self.current_tick = 0
        self.subscribers : list[Callable] = []

    def subscribe(self, function_callback):
        """Adds the function_callback to the schedulers list of functions
        to call on each tick update."""

        self.subscribers.append(function_callback)

    def _notify_subscribers(self):
        """Calls each function that is subscribed to the scheduler."""

        for function_callback in self.subscribers:
            function_callback(self.current_tick)

    def _advance_tick(self):
        """updates the current tick. if the simulation lifecycle is exceeded then
        the simulation restarts."""

        self.current_tick += 1
        if self.current_tick >= self.lifecycle:
            self.current_tick = 0

    def run(self):
        """Runs the scheduler."""
        while True:
            time.sleep(self.seconds_per_tick)
            self._advance_tick()
            self._notify_subscribers()
