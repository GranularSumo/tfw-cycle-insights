import {useState, useEffect} from 'react';
import { ENDPOINTS } from '../api';

/**
 * hook that subscribes to SSE foe sensor occupancy events,
 * for a given station
 * It fetches a snapshot via REST first, then subscribes to SSE
 */

export function useSensorStationOccupancyStream(stationId) {
    const [snapshotError, setSnapshotError] = useState(null);   //error from initial snapshot fetch
    const [occupancy, setOccupancy] = useState(null);           //latest occupancy data(either snapshot or SSE)
    const [streamError, setStreamError] = useState(null);       //error from SSE
    const [lastUpdate, setLastUpdate] = useState(null);         // timestamp of last successful SSE payload

    useEffect(() => {
        if (!stationId) return; //In no stations provided, do nothing

        let es;

            //Initial REST fetch to get current occupancy from the database backend
            fetch(ENDPOINTS.SENSOR_OCCUPANCY(stationId))
                .then(res => {
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    return res.json();
                })
                .then(data => {
                    setOccupancy(data);     //Populate occupancy with fetched data
                })
                .catch(err => {
                    console.error('[Snapshot] fetch error:', err);
                    setSnapshotError(err);  //Capture any errors from initial fetch
                });


        //Open SSE connection to receive live updates, if EventSource is supported
        if(typeof EventSource === 'function') {
            const url = ENDPOINTS.OCCUPANCY_STREAM(stationId);
            es = new EventSource(url);

            //connection open
            es.onopen = () => {
            console.log('[SSE] connected to ', url);
            setStreamError(null);   //clear previous stream errors
            };

            //listen for occupancy event
            es.addEventListener('occupancy', e => {
                try {
                    const data = JSON.parse(e.data);
                    setOccupancy(data);
                    setLastUpdate(Date.now());
                } catch (err) {
                    console.error('[SSE] parse error:', err);
                }
            });

            //Generic message handler
            es.onmessage = e => {
                try {
                    const data = JSON.parse(e.data);
                    setOccupancy(data);
                    setLastUpdate(Date.now());
                } catch (err) {
                    console.error('[SSE] onmessage error:', err);
                }
            };

            //handle errors (server/network etc)
            es.onerror = evt => {
                console.warn('[SSE] connection error, will try to reconnect:', evt, 'readyState:', es.readyState);
                setStreamError(true);   //mark that the steam has an error
                //Keep open so that SSE can reconnect
            }
        }

        //close SSE when the stationId changes
        return () => {
            if (es) {
                es.close();
                console.log('[SSE] closed for station', stationId);
            }
        };

    }, [stationId]);    //re-run if stationId changes

    //combine errors
    const error = snapshotError || streamError;

    //Return the occupancy data and any errors
    return { occupancy, error, snapshotError, streamError, lastUpdate };
}