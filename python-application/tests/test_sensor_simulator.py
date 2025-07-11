import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../app')))

import time
from datetime import datetime, timezone
from sensor_simulation import fetch_station_ids, fetch_sensors, StationSensorSimulator

# Simple test for fetch_station_ids
def test_fetch_station_ids():
    station_ids = fetch_station_ids("http://localhost:8080/api")
    assert isinstance(station_ids, list), "Should return a list"
    assert all(isinstance(sid, int) for sid in station_ids), "All station IDs should be integers"
    print("test_fetch_station_ids passed")

# Simple test for fetch_sensors_for
def test_fetch_sensors():
    # Replace 1 with a real station id from your API or mock as needed
    sensors = fetch_sensors(1, "http://localhost:8080/api")
    assert isinstance(sensors, list), "Should return a list"
    assert all(isinstance(s, dict) for s in sensors), "Sensors should be dicts"
    assert all("id" in s for s in sensors), "Each sensor dict should have 'id'"
    print("test_fetch_sensors_for passed")

# Simple test for StationSensorSimulator initialization
def test_simulator_init():
    sim = StationSensorSimulator("http://localhost:8080/api", flip_chance=0)
    assert isinstance(sim.stations, dict), "Simulator stations should be a dictonary"
    for _station_id, sensors in sim.stations.items():
        assert isinstance(sensors, dict), "Sensors should be a dictionary per station"
        for _sensor_id, state in sensors.items():
            assert state is False, "Initial sensor state should be False"
    print("test_simulator_init passed")

# Simple test for post_event toggling (seeing in sensors turn on and off correctly)
def test_post_event_toggle():
    sim = StationSensorSimulator("http://localhost:8080/api", flip_chance=1)  # always flip
    station_id = next(iter(sim.stations))
    sensor_id = next(iter(sim.stations[station_id]))

    initial_state = sim.stations[station_id][sensor_id]
    sim._post_event(station_id, sensor_id)
    new_state = sim.stations[station_id][sensor_id]
    assert new_state != initial_state, "Sensor state should have flipped"
    print("test_post_event_toggle passed")

#Run test methods
if __name__ == "__main__":
    test_fetch_station_ids()
    test_fetch_sensors()
    test_simulator_init()
    test_post_event_toggle()
    print("All tests passed!")