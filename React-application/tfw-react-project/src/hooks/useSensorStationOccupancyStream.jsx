import {useState, useEffect, useRef} from 'react';
import { ENDPOINTS } from '../api';

/**
 * hook that subscribes to SSE foe sensor occupancy events,
 * for a given station
 * Uses an initial REST snapshot fallback to get data from the database
 */

export function useSensorStationOccupancyStream(stationId) {
    const [error, setError] = useState(null);
    const [occupancy, setOccupancy] = useState(null);

    //Hold eventSource so it can be closed later
    const esRef = useRef(null);
    //Check whether an initial SSE value has been received
    const gotInitialSse = useRef(false);
    //Timer to trigger how long to wait before using the Fallback
    const fallbackTime = useRef(null);


    useEffect(() => {
        if (!stationId) return; //In no stations provided, do nothing

        //Reset for a new stationId
        gotInitialSse.current = false;
        setError(null);

        //Helper method to do REST fetch (direct database fetch for initial data)
        const RESTFetch = () => {
            //Initial REST fetch to get current occupancy from the database backend
            fetch(ENDPOINTS.SENSOR_OCCUPANCY(stationId))
                .then(res => {
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    return res.json();
                })
                .then((data) => {
                    setOccupancy(data);     //Populate occupancy with fetched data
                })
                .catch((error) => {
                    setError(error);        //Capture any errors from initial fetch
                });
            };

        /*
         * Start a short timer:
         * If the SSE does not provide an initial snapshot of the data in time
         * Fallback to the REST call
         */
        fallbackTime.current = setTimeout(() => {
            if(!gotInitialSse.current) {
                RESTFetch();
            }
        },800);

        //Open SSE connection to receive live updates, if EventSource is supported
        if(typeof EventSource === 'function') {
            const url = ENDPOINTS.OCCUPANCY_STREAM(stationId);
            const es = new EventSource(url);
            esRef.current = es;

            //When a message arrives over SSE, parse and apply
            es.onmessage = e => {
                try {
                    const data = JSON.parse(e.data);
                    setOccupancy(data);
                    // Mark that SSE delivered something; cancel fallback if pending
                    if (!gotInitialSse.current) {
                        gotInitialSse.current = true;
                        clearTimeout(fallbackTime.current);
                    }

                } catch (error) {
                    console.error('Invalid JSON ERROR: ', error);   //log errors
                }
            };

            //Handles SSE errors (server closes, network drops etc)
            es.onerror = error => {
                console.error('SSE ERROR: ', error);
                setError(error);
                es.close();
                //consider adding reconnect logic (if its worth it)
            };
        }

        //close SSE when the stationId changes
        return () => {
            if (esRef.current) {}
                esRef.current.close();
            };

    }, [stationId]);    //re-run if stationId changes

    //Return the occupancy data and any errors
    return {occupancy, error};
}