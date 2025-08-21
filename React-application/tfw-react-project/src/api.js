const API_BASE_URL = "/api";

export const ENDPOINTS = {
    DETAILS: `${API_BASE_URL}/details`,
    STATION: `${API_BASE_URL}/stations`,
    REPORT: `${API_BASE_URL}/report`,
    SENSORS_BY_STATION: (id) => `${API_BASE_URL}/stations/${id}/sensors`,
    SENSOR_OCCUPANCY: (id) => `${API_BASE_URL}/stations/${id}/sensors/occupancy`,
    OCCUPANCY_STREAM: (id) =>
        `${API_BASE_URL}/stations/${id}/sensors/occupancy/stream`,
    SENSOR_STREAM: (stationId, sensorId) =>
        `${API_BASE_URL}/stations/${stationId}/sensors/${sensorId}/stream`,
    MAX_COUNTS: (id) => `${API_BASE_URL}/stations/${id}/max-counts`,
    OVERVIEW_COUNT: () => `${API_BASE_URL}/overview/current-count`,
    OVERVIEW_STREAM: () => `${API_BASE_URL}/overview/stream`,
    STATION_CURRENT_USAGE: (id) => `${API_BASE_URL}/stations/${id}/current-usage`,
    OVERFLOW_FREQUENCY: id => `${API_BASE_URL}/stations/${id}/overflow-frequency`,
    HISTORICAL_DATA: (id) => `${API_BASE_URL}/stations/${id}/historical-data`,
};
