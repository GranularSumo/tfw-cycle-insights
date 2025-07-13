from pathlib import Path
import random, time, requests, json, threading

IMG_DIR = Path(__file__).parent.parent / "images"
SEND_TO_MODEL_URL = "http://localhost:8080/api/uploadImage"
STATIONS_LIST_URL= "http://localhost:8080/api/stations"
SOURCE_TYPE = "Station"
FPS = 1



class Camera:
    def __init__(self, station_id, camera_id, images):
        self.station_id = station_id
        self.camera_id = camera_id
        self.images = images

    def run(self):
        # a random index is picked as the starting frame
        # a random boolean is picked to determine if the frames are running in reverse
        # frames increment every second if not in reverse
        # otherwise frames decrement every second

        # this will emulate a basic video feed sending frames at 1fps
        # we can make a trigger that tells frames to repeat (maybe even repeat for a random amount of frames)
        # this should simulate change that is a bit more natural
        frame_index = random.randrange(0, 5)

        while True:
            if frame_index >= len(self.images):
                frame_index = 0
            
            img = self.images[frame_index]
            with img.open("rb") as f:
                files = {"image": (img.name, f, "application/octet-stream")}
                data  = {"stationId": self.station_id, "cameraId": self.camera_id, "sourceType": SOURCE_TYPE}

                try:
                    resp = requests.post(SEND_TO_MODEL_URL, files=files, data=data, timeout=10)
                    resp.raise_for_status()
                    result = resp.json()
                    print(f"Camera: {self.camera_id}, \nStation: {self.station_id}, \nResult: count = {result['count']} Timestamp = {result['timestamp']}\n")
                except Exception as e:
                    print(f"error sending data from camera: {self.camera_id} at: {self.station_id}: {e}")

            time.sleep(FPS)
            frame_index += 1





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

    # this seems really dumb but I couldn't think of a better way to guarantee the images
    # loaded in the correct order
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
