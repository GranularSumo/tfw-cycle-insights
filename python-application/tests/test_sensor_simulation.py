from unittest.mock import patch
import requests
import os
import sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../app')))

from sensor_simulation import fetch_station_ids, fetch_sensors, StationSensorSimulator

#Create a Mock response class
class mockResponse:
    def __init__(self, json_data, status_code=200):
        self.json_data = json_data
        self.status_code = status_code
        self.ok = 200 <= status_code < 300

    def json(self):
        return self.json_data
    
    def raise_for_status(self):
        if not self.ok:
            raise requests.HTTPError(f"{self.status_code} Error")
    
#Function to Mock get request behaviour
def mockedRequests(url):
    if (url.endswith('/stations')):
        #Return fake stations list
        return mockResponse([{"id": 1}, {"id": 2}])
    elif '/sensors' in url:
        #Return Fake sensors list
        return mockResponse([
            {"id": 1, "name": "Sensor 1"},
            {"id": 2, "name": "Sensor 2"},
        ])
    else: #Return error response
        return mockResponse(None, status_code=400)
    

"""
Test that fetch_station_ids returns a list of station IDs
using mocked API response.
"""
@patch('requests.get', side_effect=mockedRequests)
def test_fetch_station_ids(mock_get):
    station_ids = fetch_station_ids("http://localhost:8080/api")
    assert isinstance(station_ids, list), "Should return a list"
    assert all(isinstance(sid, int) for sid in station_ids), "All station IDs should be integers"
    print("test_fetch_station_ids passed")

"""
Test that fetch_sensors returns a list of sensor dictionaries with 'id' keys for each sensor
using mocked API response.
"""
@patch('requests.get', side_effect=mockedRequests)
def test_fetch_sensors(mock_get):
    sensors = fetch_sensors(1, "http://localhost:8080/api")
    assert isinstance(sensors, list), "Should return a list"
    assert all(isinstance(s, dict) for s in sensors), "Sensors should be dicts"
    assert all("id" in s for s in sensors), "Each sensor dict should have 'id'"
    print("test_fetch_sensors_for passed")

"""
Test that StationSensorSimulator initializes correctly with stations and sensors,
and that all sensors start with state False.
"""
@patch('requests.get', side_effect=mockedRequests)
def test_simulator_init(mock_get):
    sim = StationSensorSimulator("http://localhost:8080/api", flip_chance=0)
    assert isinstance(sim.stations, dict), "Simulator stations should be a dictonary"
    for _station_id, sensors in sim.stations.items():
        assert isinstance(sensors, dict), "Sensors should be a dictionary per station"
        for _sensor_id, state in sensors.items():
            assert state is False, "Initial sensor state should be False"
    print("test_simulator_init passed")

"""
Test that StationSensorSimulator._post_event flips sensor state correctly.
"""
@patch('requests.get', side_effect=mockedRequests)
def test_post_event_toggle(mock_get):
    sim = StationSensorSimulator("http://localhost:8080/api", flip_chance=1)  # always flip
    station_id = next(iter(sim.stations))
    sensor_id = next(iter(sim.stations[station_id]))

    initial_state = sim.stations[station_id][sensor_id]
    sim._post_event(station_id, sensor_id)
    new_state = sim.stations[station_id][sensor_id]
    assert new_state != initial_state, "Sensor state should have flipped"
    print("test_post_event_toggle passed")

"""
Run all above test methods
Has to be done this was as main in sensor_simulation triggers and infinite loop
"""
if __name__ == "__main__":
    test_fetch_station_ids()
    test_fetch_sensors()
    test_simulator_init()
    test_post_event_toggle()
    print("All tests passed!")