from pathlib import Path

class Config:
    """The config class handles all the settings
    that can change how the simulation acts.
    """

    IMG_DIR = Path(__file__).parent.parent / "images"

    BACKEND_URL = "http://localhost:8080"
    UPLOAD_URL = f"{BACKEND_URL}/api/uploadImage"
    STATIONS_URL = f"{BACKEND_URL}/api/stations"
    SOURCE_TYPE = "Station"


    # ======================================================================
    # Simulation Timing Settings.
    # ======================================================================

    # Sets the FPS for the simulated cameras.
    CCTV_FPS = 1

    # Sets the overall length of the simulation cycle.
    TICKS_PER_CYCLE = 300

    # Sets the real-time seconds per tick in the simulation.
    SECONDS_PER_TICK = 1


    # ======================================================================
    # Parking Behaviour Settings.
    # ======================================================================

    # Sets the maximum number of ticks a frame can be held for.
    # (a bike is parked.)
    MAX_PARKED_TIME = 2

    # The probability of flipping the frame direction per tick.
    # (e.g. 5% chance bikes will start leaving.)
    UNPREDICTABILITY = 0.05

    # The probability of jumping to a random frame per tick.
    # (e.g. 2% chance a group of people turn up at the same time.)
    BURST_CHANCE = 0.02

    # The base chance that the cycle starts a "busy" period,
    # where more bikes stay for longer.
    BUSY_PERIOD_CHANCE = 0.05

    # The rate that the busy period chance increases per tick.
    BUSY_RAMP_RATE = 0.0005

    # Increases the chance of busy periods when there are more
    # bikes at the station.
    FRAME_POS_RAMP = 0.3


    # ======================================================================
    # Network Simulation Settings.
    # ======================================================================

    # The chance that a frame is dropped instead of sent.
    FRAME_DROP_PROBABILITY = 0.01

    # The probability of corrupted data being sent that will
    # receive a bad request error.
    BAD_REQUEST_PROBABILITY = 0.01

    # Sets the base range for network latency.
    BASE_REQUEST_LATENCY_RANGE = (0.0, 0.02)

    # Multiplies the base latency range to try to make the
    # network simulation more dynamic.
    LATENCY_MULTIPLIER_RANGE = (1, 10)

    # The max time in seconds to wait for a network request.
    REQUEST_MAX_TIMEOUT = 60


    # ======================================================================
    # Camera Malfunction Settings
    # ======================================================================

    # The probability that the camera will malfunction on this tick.
    CAMERA_MALFUNCTION_PROBABILITY = 0.001

    # The probability that a multi-camera outage will happen
    # on this tick.
    MALFUNCTION_BURST_PROBABILITY = 0.001

    # The probability that the camera will recover on this tick.
    CAMERA_RECOVERY_PROBABILITY = 0.1

    # Sets the minimum number of ticks that a camera is down for
    # before it has the chance to recover.
    MIN_MALFUNCTION_TICKS = 60

    # Sets the maximum number of ticks that a camera is down for
    # before it has the chance to recover.
    MAX_MALFUNCTION_TICKS = 120

