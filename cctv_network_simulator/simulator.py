import time
import threading

from .config import Config
from .utils import ImageLoader, NetworkClient
from .core import Scheduler, Station, StationManager

class CCTVSimulator:
    """The simulator class that handles all the other objects."""

    def __init__(self):
        self.network_client = NetworkClient(Config.UPLOAD_URL, Config.STATIONS_URL, Config.REQUEST_MAX_TIMEOUT)
        self.image_loader = ImageLoader(Config.IMG_DIR)
        self.station_manager = StationManager(self.network_client)
        self.scheduler = Scheduler(Config.TICKS_PER_CYCLE, Config.SECONDS_PER_TICK)
        self.stations = []

    def initialise(self):
        scheduler_thread = threading.Thread(target=self.scheduler.run, daemon=True)
        scheduler_thread.start()

        images = self.image_loader.load_images()

        station_details_list = self.station_manager.get_stations_with_cameras()

        for station_details in station_details_list:
            station = Station(station_details, images, self.scheduler, self.network_client)
            self.stations.append(station)


    def print_system_health(self):
        print("\n" + "="*50)
        print("SYSTEM HEALTH REPORT")
        print("="*50)

        for station in self.stations:
            health = station.get_station_health_summary()
            print(f"Station {health['station_id']}: "
                  f"{health['operational']}/{health['total_cameras']} cameras operational "
                  f"({health['operational_percentage']:.1f}%)")

            for camera in station.cameras:
                print(f"  {camera.get_status_summary()}")

        print("="*50)


    def start(self):
        self.initialise()

        for station in self.stations:
            station.start_cameras()

        def health_monitor():
            while True:
                time.sleep(30)
                self.print_system_health()

        health_thread = threading.Thread(target=health_monitor, daemon=True)
        health_thread.start()

        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\nCamera feed has been closed.")
            self.print_system_health()
