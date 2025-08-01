import { useState, useEffect } from 'react';
import { ENDPOINTS } from '../api';

/**
 * Subscribe to an  SSE stream for a specific sensor at a specific station
 */

export function useSensorStationOccupancyStream(stationId) {
    const [error, setError] = useState(null);
    const [occupancy, setOccupancy] = useState(null);


    useEffect(() => {
        if (!stationId) return;

        fetch(ENDPOINTS.SENSOR_OCCUPANCY(stationId))
            .then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
            })
        .then(setOccupancy)
        .catch(setError);

        //only write SSE if it exists
        let es;
        if(typeof EventSource === 'function') {
            const url = ENDPOINTS.OCCUPANCY_STREAM(stationId);
            es = new EventSource(url);

            es.onmessage = e => {
                try {
                    setOccupancy(JSON.parse(e.data));
                } catch (error) {
                    console.error('Invalid JSON ERROR: ', error);
                }
            };

            es.onerror = error => {
                console.error('SSE ERROR: ', error);
                setError(error);
                es.close();
                //consider adding reconnect logic (if its worth it)
            };
        }

        return () => {
            if (es)
                es.close();
            };

    }, [stationId]);

    return {occupancy, error};
}