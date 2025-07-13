from pathlib import Path
import random, time, requests, json, threading

IMG_DIR = Path(__file__).parent.parent / "images"
SEND_TO_MODEL_URL = "http://localhost:8080/api/uploadImage"
STATIONS_LIST_URL= "http://localhost:8080/api/stations"
SOURCE_TYPE = "Station"
FPS = 1
MAX_FPS_HOLD = 5 # This basically pauses the current frame 

"""
Increments through a series of cctv 'frames' with some 
randomness to simulate a live video feed.
"""
class Camera:
    def __init__(self, station_id, camera_id, images):
        self.station_id = station_id
        self.camera_id = camera_id
        self.images = images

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
        try:
            resp = requests.post(SEND_TO_MODEL_URL, files=files, data=data, timeout=10)
            resp.raise_for_status()
            result = resp.json()
            print(f"Camera: {self.camera_id}, \nStation: {self.station_id}, \nResult: count = {result['count']} Timestamp = {result['timestamp']}\n")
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

    def run(self):
        self._init_frame_state()
        while True:
            self._send_current_frame()
            time.sleep(1.0 / FPS)
            if self._should_increment_frame():
                self._step_frame_index()
                self.frame_hold = random.randrange(0, 5)
                

"""
Creates camera objects for each index in the stations camera list.
Starts a separate thread for each cameras 'video feed' to simulate
all the cameras in the system running in parallel.
"""
class Station:
    def __init__(self, station_details, images):
        self.station_id = station_details['id']
        self.camera_ids = station_details['cameraIds']
        self.cameras = []
        for id in self.camera_ids:
            self.cameras.append(Camera(self.station_id, int(id), images))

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
    imgs = load_images()
    station_details_list = get_stations_with_cameras()
    
    stations = []

    for station in station_details_list:
        stations.append(Station(station, imgs))

    for station in stations:
        station.start_cameras()

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nCamera feed has been closed.")


if __name__ == "__main__":
    main()
