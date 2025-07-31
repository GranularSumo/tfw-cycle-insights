const API_BASE_URL = '/api';

export const ENDPOINTS = {
    DETAILS: `${API_BASE_URL}/details`,
    STATION: `${API_BASE_URL}/stations`,
    REPORT: `${API_BASE_URL}/report`,
    STATION: `${API_BASE_URL}/stations`,
    SENSORS_BY_STATION: id => `${API_BASE_URL}/stations/${id}/sensors`,
    SENSOR_OCCUPANCY: id => `${API_BASE_URL}/stations/${id}/sensors/occupancy`,
    OCCUPANCY_STREAM: id => `${API_BASE_URL}/stations/${id}/sensors/occupancy/stream`,
    SENSOR_STREAM: (stationId,sensorId) => `${API_BASE_URL}/stations/${stationId}/sensors/${sensorId}/stream`
}