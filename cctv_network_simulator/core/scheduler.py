import time

class Scheduler:
    def __init__(self, ticks_per_cycle: int, seconds_per_tick: float):
        self.lifecycle = ticks_per_cycle - 1
        self.seconds_per_tick = seconds_per_tick
        self.current_tick = 0
        self.subscribers = []

    def subscribe(self, function_callback):
        self.subscribers.append(function_callback)

    def _notify_subscribers(self):
        for function_callback in self.subscribers:
            function_callback(self.current_tick)

    def _advance_tick(self):
        self.current_tick += 1
        if self.current_tick >= self.lifecycle:
            self.current_tick = 0

    def run(self):
        while True:
            time.sleep(self.seconds_per_tick)
            self._advance_tick()
            self._notify_subscribers()