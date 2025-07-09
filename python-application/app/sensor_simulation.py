import time
import random
from datetime import datetime, timezone
import requests

API_BASE = "http://localhost:8080/api/stations"
CYCLE_SEC = 20      #Time given to complete pass though all sensors
FLIP_CHANCE = 0.2 #Chance for a given sensor to change states
STATION_IDS = [1, 2, 4] #Which station ids will be simulated

def discover_sensors(station_ids=STATION_IDS):
    """
    Go to request API path to set a list of all sensors at each given STATION_IDS
    Return a dictionary of results
    """
    station_sensors = {}
    for sid in station_ids:
        resp = requests.get(f"{API_BASE}/{sid}/sensors")
        resp.raise_for_status()
        station_sensors[sid] = [s["id"] for s in resp.json()]
    return station_sensors

"""
# For each sensor in each station, apply FLIP_CHANCE to reandomly decide if it will change states
# If it changes states, build a payload with given yield results
# """
def generate_cycle_payloads(station_sensors, flip_chance=FLIP_CHANCE):
    """
    Gives (station_id, sensor_id, is_on, timestamp) tuples for each flip.
    Timestamp is the same for all flips per cycle
    """
    timestamp = datetime.now(timezone.utc).isoformat()
    for station_id, sensors in station_sensors.items():
        for sensor_id in sensors:
            if random.random() < flip_chance:
                is_on = random.choice([True, False])
                yield {
                    "stationId": station_id,
                    "sensorId":  sensor_id,
                    "isOn":      is_on,
                    "timestamp": timestamp
                }

#Present to simulate main_loop processing without being in an infinate loop
#Used in test_sensor_simulator to test functionality
def run_cycle_post(session=None):

    if session is None:
        session = requests

    station_sensors = discover_sensors()
    results = []
    for payload in generate_cycle_payloads(station_sensors):
        r = session.post(f"{API_BASE.replace('/stations','')}/sensor-events", json=payload)
        results.append((payload, r.status_code))
    return results

def main_loop():
    """
    Start of continuous simulation
    - Get all sensors before the cycle
    - For every second passed in CYCLE_SEC
        - Generate a random flip
        - Post the results 
        - sleep until the next cycle
    """
    station_sensors = discover_sensors()
    while True:
        start = time.time()

        #For each time a sensor isOn is flipped, print results and try posting to url
        for payload in generate_cycle_payloads(station_sensors):
            print(f"[{datetime.now(timezone.utc):%H:%M:%S}] → {payload}")
            try:
                r = requests.post(f"{API_BASE.replace('/stations','')}/sensor-events", json=payload)
                print(f"   POST → {r.status_code}")
            except Exception as e:
                print("   ! POST error:", e)

        #Find out how long the cycle took, then sleep for the remaining time
        elapsed = time.time() - start
        if elapsed < CYCLE_SEC:
            time.sleep(CYCLE_SEC - elapsed)
        print() #Blank line between cycles

if __name__ == "__main__":
    main_loop()
