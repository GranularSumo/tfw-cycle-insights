#Original code for creating a python code continuous loop for sensor states
import time
import random
from datetime import datetime, timezone
import requests

API_BASE = "http://localhost:8080/api/stations"
CYCLE_SEC = 20
FLIP_CHANCE = 0.2
STATION_IDS = [1, 2, 4]

# 1) Discover sensors for each station
station_sensors = {}
for sid in STATION_IDS:
    resp = requests.get(f"{API_BASE}/{sid}/sensors")
    resp.raise_for_status()
    station_sensors[sid] = [s['id'] for s in resp.json()]
print("Discovered sensors:", station_sensors)

# 2) Continuous cycle, flip_chance to On/Off and send the value for each station sensor via payload
while True:
    cycle_start = time.time()
    timestamp = datetime.now(timezone.utc).isoformat()

    for station_id, sensors in station_sensors.items():
        for sensor_id in sensors:
            if random.random() < FLIP_CHANCE:
                is_on = random.choice([True, False])
                payload = {
                    "stationId":  station_id,
                    "sensorId":   sensor_id,
                    "isOn":       is_on,
                    "timestamp":  timestamp
                }
                print(f"[{datetime.now(timezone.utc):%H:%M:%S}] → {payload}")
                try:
                    r = requests.post("http://localhost:8080/api/sensor-events", json=payload)
                    print(f"   POST → {r.status_code}")
                except Exception as e:
                    print("   ! POST error:", e)

    # sleep remainder to keep a fixed cycle length
    elapsed = time.time() - cycle_start
    if elapsed < CYCLE_SEC:
        time.sleep(CYCLE_SEC - elapsed)
    print()
