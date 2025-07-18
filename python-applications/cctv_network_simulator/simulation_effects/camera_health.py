import random, threading
from enum import Enum
from ..config import Config


class CameraStatus(Enum):
    OPERATIONAL = "operational"
    MALFUNCTIONING = "malfunctioning"
    RECOVERING = "recovering"


class CameraHealth:
    """Manages camera health, handles malfunction and recovery logic."""

    def __init__(self, camera_id: int, station_id: int):
        self.camera_id = camera_id
        self.station_id = station_id
        self.status = CameraStatus.OPERATIONAL
        self.malfunctioning_start_tick = 0
        self.malfunctioning_duration = 0
        self.total_malfunctions = 0
        self.total_downtime = 0
        self._last_malfunction_message_tick = 0

    def check_for_malfunction(self, current_tick: int) -> bool:
        """Checks to see if the camera should malfunction this tick.
        Returns true or false."""

        if self.status == CameraStatus.OPERATIONAL:
            if random.random() < Config.CAMERA_MALFUNCTION_PROBABILITY:
                self.trigger_malfunction(current_tick)
                return True
        return False

    def trigger_malfunction(self, current_tick: int):
        """Triggers a camera malfunction. Sets the start time and max duration,
        and records the number of malfunctions that this camera has
        had during this cycle. also prints the current malfunction details."""

        self.status = CameraStatus.MALFUNCTIONING
        self.malfunctioning_start_tick = current_tick
        self.malfunctioning_duration = random.randint(
            Config.MIN_MALFUNCTION_TICKS,
            Config.MAX_MALFUNCTION_TICKS)
        self.total_malfunctions += 1

        print(f"Camera: {self.camera_id}, Station: {self.station_id}"
              f" Malfunction: started at tick {current_tick},"
              f" expected duration: {self.malfunctioning_duration} ticks")

    def check_for_recovery(self, current_tick: int) -> bool:
        """checks to see if the camera should start to recover on this tick. If not,
        it notifies the console that the camera is still malfunctioning."""

        if self.status == CameraStatus.MALFUNCTIONING:
            ticks_down = current_tick - self.malfunctioning_start_tick

            if ticks_down >= Config.MIN_MALFUNCTION_TICKS:
                if (random.random() < Config.CAMERA_RECOVERY_PROBABILITY or
                        ticks_down >= self.malfunctioning_duration):
                    self._trigger_recovery(current_tick)
                    return True
            if ticks_down > 0 and ticks_down % 10 == 0 and ticks_down != self._last_malfunction_message_tick:
                print(f"Camera: {self.camera_id}, Station: {self.station_id},"
                      f" still malfunctioning. Current downtime: {ticks_down}")
                self._last_malfunction_message_tick = ticks_down

        return False

    def _trigger_recovery(self, current_tick: int):
        """Changes the camera status to 'Recovering',
        updates the camera downtime info,
        and notifies the console of the recovery."""

        downtime = current_tick - self.malfunctioning_start_tick
        self.total_downtime += downtime
        self.status = CameraStatus.RECOVERING

        print(f"Camera: {self.camera_id}, Station: {self.station_id}, "
              f"Recovering: was down for {downtime} ticks.")

        def finish_recover():
            self.status = CameraStatus.OPERATIONAL
            print(f"Camera: {self.camera_id}, Station: {self.station_id}, "
                  f"Recovering: was down for {downtime} ticks.")

        threading.Timer(2.0, finish_recover).start()

    def is_operational(self) -> bool:
        """Returns True or False"""

        return self.status == CameraStatus.OPERATIONAL

    def is_recovering(self) -> bool:
        """Returns True or False"""

        return self.status == CameraStatus.RECOVERING

    def is_malfunctioning(self) -> bool:
        """Returns True or False"""

        return self.status == CameraStatus.MALFUNCTIONING

    def get_health_status(self) -> dict:
        """Returns a summary of the health of the camera."""

        return {
            "camera_id": self.camera_id,
            "station_id": self.station_id,
            "status": self.status,
            "total_malfunctions": self.total_malfunctions,
            "total_downtime": self.total_downtime,
            "current_uptime_percentage": self._calculate_uptime_percentage()
        }

    def _calculate_uptime_percentage(self) -> float:
        """Returns the calculated uptime percentage of this camera."""

        if self.total_downtime == 0:
            return 100.0

        total_time = self.total_downtime + 100
        return ((total_time - self.total_downtime) / total_time) * 100
