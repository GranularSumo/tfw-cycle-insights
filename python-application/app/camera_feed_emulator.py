from pathlib import Path
import random, time, requests, json, threading

IMG_DIR = Path(__file__).parent.parent / "images"
SEND_TO_MODEL_URL = "http://localhost:8080/api/uploadImage"
STATIONS_LIST_URL= "http://localhost:8080/api/stations"
SOURCE_TYPE = "Station"

# Simulation parameters
FPS = 1
MAX_FPS_HOLD = 5
SIMULATION_CYCLE_LENGTH = 60
FRAME_DROP_PROBABILITY = 0.05
BAD_REQUEST_PROBABILITY = 0.05
MAX_REQUEST_LATENCY = 0.02
MAX_LATENCY_MULTIPLIER = 10


class Scheduler:
    def __init__(self, lifecycle):
        self.lifecycle = lifecycle
        self.current_tick = 0
        self.subscribers = []

    def subscribe(self, callback):
        self.subscribers.append(callback)

    def _notify_subscribers(self):
        for call in self.subscribers:
            call(self.current_tick)

    def _advance_tick(self):
        self.current_tick += 1

        if self.current_tick >= self.lifecycle:
            self.current_tick = 1

    def run(self):
        while True:
            time.sleep(1.0 / FPS)
            self._advance_tick()
            self._notify_subscribers()


"""
Increments through a series of cctv 'frames' with some 
randomness to simulate a live video feed.
"""
class Camera:
    def __init__(self, station_id, camera_id, images):
        self.station_id = station_id
        self.camera_id = camera_id
        self.images = images
        self.current_tick = 1
        self.latency = random.uniform(0, MAX_REQUEST_LATENCY)
        self.latency_multiplier = random.uniform(0, MAX_LATENCY_MULTIPLIER)

    def _init_frame_state(self):
        self.max_frame = len(self.images) - 1
        self.frame_index = random.randrange(0, self.max_frame)
        self.frame_hold = random.randrange(0, MAX_FPS_HOLD)
        self.reverse_frame_order = random.choice([True, False])

    def _send_current_frame(self):
        img = self.images[self.frame_index]
        with img.open("rb") as f:
            files = {"image": (img.name, f, "application/octet-stream")}
            data  = {"stationId": self.station_id, "cameraId": self.camera_id, "sourceType": SOURCE_TYPE}
            self.send_request(files, data)

    def send_request(self, files, data):

        latency_ms = self.latency * 1000

        try:
            if self._request_was_bad():
                resp = requests.porst(SEND_TO_MODEL_URL, data="bad data", timeout=10)
            else:
                resp = requests.post(SEND_TO_MODEL_URL, files=files, data=data, timeout=10)
            
            resp.raise_for_status()
            result = resp.json()
            print(f"Camera: {self.camera_id}, \nStation: {self.station_id}, \nResult: count = {result['count']} Timestamp = {result['timestamp']} Latency = {latency_ms:.0f}ms\n")
        except Exception as e:
            print(f"error sending data from camera: {self.camera_id} at: {self.station_id}: {e}")

    def _should_increment_frame(self):
            if self.frame_hold > 0:
                self.frame_hold -= 1
                return False
            return True

    def _step_frame_index(self):
        if self.frame_index >= self.max_frame and not self.reverse_frame_order:
            self.reverse_frame_order = True
        elif self.frame_index <= 0 and self.reverse_frame_order:
            self.reverse_frame_order = False

        if self.reverse_frame_order:
            self.frame_index -= 1
        else:
            self.frame_index += 1

    def on_tick(self, current_tick):
        self.current_tick = current_tick

    def _frame_was_dropped(self):
        return random.random() < FRAME_DROP_PROBABILITY

    def _request_was_bad(self):
        return random.random() < BAD_REQUEST_PROBABILITY

    def _set_cycle_latency(self):
        self.latency = random.uniform(0, MAX_REQUEST_LATENCY) * self.latency_multiplier

    def _set_cycle_latency_multiplier(self):
        self.latency_multiplier = random.uniform(0, MAX_LATENCY_MULTIPLIER)


    def run(self):
        self._init_frame_state()
        
        while True:

            self._set_cycle_latency()

            if not self._frame_was_dropped():
                time.sleep(self.latency)
                self._send_current_frame()

            time.sleep(1.0 / FPS)
            if self._should_increment_frame():
                self._step_frame_index()

                # I'm sure I can think of a better way to simulate busy periods than this.
                if self.current_tick >= 45:
                    self.frame_hold = random.randrange(2, 8)
                else:
                    self.frame_hold = random.randrange(0, 3)

                if self.current_tick == 1:
                    self._set_cycle_latency_multiplier()

                

"""
Creates camera objects for each index in the stations camera list.
Starts a separate thread for each cameras 'video feed' to simulate
all the cameras in the system running in parallel.
"""
class Station:
    def __init__(self, station_details, images, scheduler):
        self.station_id = station_details['id']
        self.camera_ids = station_details['cameraIds']
        self.cameras = []
        for id in self.camera_ids:
            self.cameras.append(Camera(self.station_id, int(id), images))
        for camera in self.cameras:
            scheduler.subscribe(camera.on_tick)

    def start_cameras(self):
        for camera in self.cameras:
            thread = threading.Thread(target=camera.run, daemon=True)
            thread.start()



"""Loads the images from the specified file path"""
def load_images():

    cwd = Path().resolve()
    imgs = []
    extensions = {"*.JPG", "*.jpg", "*.JPEG", "*.jpeg", "*.PNG", "*.png"}
    for fileType in extensions:
        imgs.extend(IMG_DIR.glob(fileType))

    if not imgs:
        raise RuntimeError(f"No images were found in {IMG_DIR}")

    # This seems really dumb but I couldn't think of a better way to 
    # guarantee that the images loaded in the correct order.
    imgs = sorted(imgs)

    return imgs



"""Retrieves the list of stations and returns only the ones that have cameras."""
def get_stations_with_cameras():
    try:
        response = requests.get(STATIONS_LIST_URL)
    except Exception as e:
        print(f"An error occured while trying to fetch the list of stations: {e}")

    station_list = json.loads(response.content)

    stations_with_cameras = []

    for station in station_list:
        if station['cameraIds'] != '':
            stations_with_cameras.append(station)

    return stations_with_cameras


"""
Initialises all necessary data and runs the cctv emulator.
Creates station objects for all stations returned from the backend.
"""
def main():

    scheduler = Scheduler(SIMULATION_CYCLE_LENGTH)
    scheduler_thread = threading.Thread(target=scheduler.run, daemon=True)
    scheduler_thread.start()

    imgs = load_images()
    station_details_list = get_stations_with_cameras()
    
    stations = []

    for station in station_details_list:
        stations.append(Station(station, imgs, scheduler))

    for station in stations:
        station.start_cameras()

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nCamera feed has been closed.")


if __name__ == "__main__":
    main()
