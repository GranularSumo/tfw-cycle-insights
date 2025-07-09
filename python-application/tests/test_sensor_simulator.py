import unittest
from unittest.mock import patch
import requests

from app.sensor_simulation import ( #Get methods from sensor_simulation class
    discover_sensors,
    generate_cycle_payloads,
    run_cycle_post,
)

class DummyResponse:
    """stand in for request.response"""
    def __init__(self, data, status=200):
        self._data = data
        self.status_code = status

    def raise_for_status(self):
        """simulate network error 400"""
        if self.status_code >= 400:
            raise Exception(f"HTTP {self.status_code}")

    def json(self):
        return self._data #Return whatever fake JSON was passed in

"""Group all sensor-simulator tests in one class"""
class TestSensorSimulator(unittest.TestCase):

    def test_discover_sensors_returns_ids(self):
        """discover_sensor should call path of /stations/{id}/sensors and return dummy response
            use requests.get so it nevers hits a real HTTP
        """
        with patch.object(requests, "get", lambda url: DummyResponse([{"id":1}, {"id":2}])):
            result = discover_sensors([42])
        self.assertEqual(result, {42: [1, 2]})

    def test_generate_cycle_payloads_flips_all(self):
        """ force every sensor to flip, and choice always True
            Set all sensors to 0(off), then flip to 1(On)
        """ 
        with patch("random.random", lambda: 0.0), patch("random.choice", lambda seq: True):
            fake = {1: [10], 2: [20, 21]}
            payloads = list(generate_cycle_payloads(fake, flip_chance=1.0))

        # one per sensor, ensures isOn returns a Boolean
        self.assertEqual(len(payloads), 3)
        for p in payloads:
            self.assertIn("stationId", p)
            self.assertIn("sensorId", p)
            self.assertIsInstance(p["isOn"], bool)
            self.assertIn("timestamp", p)

    def test_run_cycle_post_posts_and_return_status(self):
        """
        Use discover_sensors and generate_cycle_payloads
        Sends each payload exactly once to the /sensor-events endpoint.
        Return a list of the response
        """
        with patch("app.sensor_simulation.discover_sensors", return_value={1:[5]}), \
             patch("app.sensor_simulation.generate_cycle_payloads", return_value=[{"stationId":1,"sensorId":5,"isOn":False,"timestamp":"X"}]):
            class FakeSession:
                def __init__(self):
                    self.posts = []
                def post(self, url, json):
                    self.posts.append((url, json))
                    return DummyResponse(None, status=201)

            sess = FakeSession()
            results = run_cycle_post(session=sess)

        self.assertEqual(len(results), 1) #Checks that only one post happened
        payload, status = results[0]
        self.assertEqual(status, 201)
        # ensure the correct endpoint was called
        self.assertTrue(sess.posts[0][0].endswith("/sensor-events"))

if __name__ == "__main__":
    unittest.main()