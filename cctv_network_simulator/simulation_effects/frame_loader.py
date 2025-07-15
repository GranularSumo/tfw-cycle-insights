import random
from ..config import Config

class FrameLoader:
    def __init__(self, total_frames: int):
        self.total_frames = total_frames
        self.max_index = total_frames - 1
        self.frame_index = 0
        self.held_frame_countdown = 0
        self.reverse_frame_order = False
        self._initialise_frame_state()

    def _initialise_frame_state(self):
        self.frame_index = random.randint(0, self.max_index)
        self.held_frame_countdown = random.randint(0, Config.MAX_PARKED_TIME)
        self.reverse_frame_order = random.choice([True, False])

    def frame_should_update(self) -> bool:
        if self.held_frame_countdown > 0:
            self.held_frame_countdown -= 1
            return False
        return True


    def step_frame_index(self, current_tick: int):
        dice_roll = random.random()

        if dice_roll < Config.BURST_CHANCE:
            self.frame_index = random.randint(0, self.max_index)
            return
        elif dice_roll < Config.UNPREDICTABILITY:
            self.reverse_frame_order = not self.reverse_frame_order

        if self.frame_index >= self.max_index and not self.reverse_frame_order:
            self.reverse_frame_order = True
        elif self.frame_index <= 0 and self.reverse_frame_order:
            self.reverse_frame_order = False

        if self.reverse_frame_order:
            self.frame_index -= 1
        else:
            self.frame_index += 1


    def set_frame_hold(self, current_tick: int):
        midpoint = max(1, self.max_index // 2)
        pos_factor = (self.frame_index - midpoint) / midpoint
        busy_chance = min(1.0,
                          Config.BUSY_PERIOD_CHANCE +
                          current_tick *
                          Config.BUSY_RAMP_RATE +
                          pos_factor *
                          Config.FRAME_POS_RAMP
                          )
        average_parked_time = Config.MAX_PARKED_TIME // 2

        if random.random() < busy_chance and self.frame_index >= midpoint:
            self.held_frame_countdown = random.randint(average_parked_time, Config.MAX_PARKED_TIME)
        else:
            self.held_frame_countdown = random.randint(0, average_parked_time)

