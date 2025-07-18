import requests
import os
import sys
import pytest
import time
from unittest.mock import patch, MagicMock

#Can be removed if it causes problems on your machine
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../models')))

from ..sensor_simulator import StationSensorSimulator, waitForApi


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
    

#Function to Mock get request session
def mockedSession(url, *args, **kwargs):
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
    
@pytest.fixture
def patched_session():
    with patch('sensor_simulation.requests.Session') as mock_get:
        mock_session = MagicMock()
        mock_session.get.side_effect = mockedSession
        mock_get.return_value = mock_session
        yield mock_session.get


def test_wait_for_api_timeout(patched_session):
    with patch('requests.get', side_effect=requests.ConnectionError):
        start = time.time()
        result = waitForApi("http://fakeurl/api", timeout=10, interval=5)
        end = time.time()

    assert result is False
    assert 3 <= end - start < 15

"""
Test that fetch_station_ids returns a list of station IDs
using mocked API response.
"""
def test_fetch_station_ids(patched_session):
    sim = StationSensorSimulator()
    station_ids = sim.fetch_station_ids()
    assert station_ids == [1, 2]

"""
Test that fetch_sensors returns a list of sensor dictionaries with 'id' keys for each sensor
using mocked API response.
"""
def test_fetch_sensors(patched_session):
    sim = StationSensorSimulator()
    sensors = sim.fetch_sensors(1)
    assert isinstance(sensors, list), "Should return a list"
    assert all(isinstance(s, dict) for s in sensors), "Sensors should be dicts"
    assert all("id" in s for s in sensors), "Each sensor dict should have 'id'"

"""
Test that StationSensorSimulator initializes correctly with stations and sensors,
and that all sensors start with state False.
"""
def test_simulator_init(patched_session):
    sim = StationSensorSimulator()
    assert 1 in sim.stations
    assert 2 in sim.stations
    assert isinstance(sim.stations, dict), "Simulator stations should be a dictonary"
    for _station_id, sensors in sim.stations.items():
        assert isinstance(sensors, dict), "Sensors should be a dictionary per station"
    
    "Initial sensor state should be False"
    for sensor_state in sim.stations[1].values():
        assert sensor_state is False 

"""
Test that StationSensorSimulator._post_event flips sensor state correctly.
"""
def test_post_event_toggle(patched_session):
    sim = StationSensorSimulator(flip_chance=1)  # always flip
    station_id = next(iter(sim.stations))
    sensor_id = next(iter(sim.stations[station_id]))
    initial_state = sim.stations[station_id][sensor_id] #Saves surrent state

    with patch.object(sim.session, 'post', return_value=MagicMock(status_code=200)):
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
    test_wait_for_api_timeout()
    print("All tests passed!")