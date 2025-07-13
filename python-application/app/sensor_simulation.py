import time
import random
from datetime import datetime, timezone
import requests

# Config 
API_BASE    = "http://localhost:8080/api"
FLIP_CHANCE = 0.2

# API Functions to get all stations
def fetch_station_ids(api_base: str) -> list[int]:
    resp = requests.get(f"{api_base}/stations")
    resp.raise_for_status()
    return [s["id"] for s in resp.json()]

#APIfunction to fetch the sensors based on the station_id
def fetch_sensors(station_id: int, api_base: str) -> list[dict]:
    resp = requests.get(f"{api_base}/stations/{station_id}/sensors")
    resp.raise_for_status()
    try:
        return resp.json()
    except Exception as e: #If failed to get JSON
        print(f"[ERROR] Failed to parse JSON for station {station_id} (HTTP {resp.status_code})")
        print("Response content:", repr(resp.text))
        raise

#Sensor Simulator Class
"""
This function is executed once when main in run
Does not automatically add a new sensor/station if they are created after the program is running
"""
class StationSensorSimulator:
    def __init__(self, api_base: str = API_BASE, flip_chance: float = FLIP_CHANCE):
        self.api_base    = api_base.rstrip("/")
        self.flip_chance = flip_chance

        # Load all stations and sensors
        station_ids = fetch_station_ids(self.api_base)
        if not station_ids:
            raise RuntimeError("No stations found on your API!")

        self.stations = {}
        for station_id in station_ids:
            sensors_data = fetch_sensors(station_id, self.api_base)
            sensor_ids = [s['id'] for s in sensors_data]
            if sensor_ids:
                # Initialize each sensor's state to False (off)
                self.stations[station_id] = {sid: False for sid in sensor_ids}

        if not self.stations:
            raise RuntimeError("No stations with sensors found!")

        print("Loaded stations and sensors:")
        for sid, sensors in self.stations.items():
            print(f"Station {sid}: {list(sensors.keys())}")

    #Send Payload data to waiting api
    def _post_event(self, station_id: int, sensor_id: int):
        # Randomly toggle the sensor state
        if random.random() < self.flip_chance:
            self.stations[station_id][sensor_id] = not self.stations[station_id][sensor_id]

        payload = {
            "stationId": station_id,
            "sensorId":  sensor_id,
            "isOn":      self.stations[station_id][sensor_id],
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

        print(f"[{datetime.now(timezone.utc):%H:%M:%S}] → {payload}")
        try:
            r = requests.post(f"{self.api_base}/sensor-events", json=payload)
            print(f" > POST -> {r.status_code}")
        except Exception as e:
            print(" > POST error:", e)

    def run(self):
        station_ids = list(self.stations.keys())

        while True:
            # Select a Random station, then a random sensor from that station each time
            station_id = random.choice(station_ids)
            sensor_id = random.choice(list(self.stations[station_id].keys()))

            self._post_event(station_id, sensor_id)
            time.sleep(random.uniform(0.5, 1.5))

#Run Simulator
if __name__ == "__main__":
    sim = StationSensorSimulator()
    sim.run()
