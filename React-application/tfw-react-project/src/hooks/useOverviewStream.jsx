import {useEffect, useState} from "react";
import { ENDPOINTS } from "../api.js"


export function useOverviewStream() {
    const [snapshotError, setSnapshotError] = useState(null);
    const [occupiedCount, setOccupiedCount] = useState(null);
    const [streamError, setStreamError] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const loadInitialCount = async () => {
            try {
                const res = await fetch(ENDPOINTS.OVERVIEW_COUNT());
                if (!res.ok) throw new Error(res.statusText);
                const data = await res.json();
                if (isMounted && typeof data.count === "number") {
                    setOccupiedCount(data.count);
                }
            } catch (error) {
                console.error("Initial DB fetch failed", error);
                if (isMounted) {
                    setSnapshotError(error);
                }
            }
        };

        loadInitialCount();

        let es

        if (typeof EventSource === 'function') {

            const url = ENDPOINTS.OVERVIEW_STREAM();
            es = new EventSource(url);

            es.onopen = () => {
                console.log('[SSE] connected to ', url);
                setStreamError(null);
            }

            es.onmessage = (e) => {
                try {
                    const { delta } = JSON.parse(e.data);
                    if (isMounted && typeof delta === "number") {
                        setOccupiedCount((prev) => (prev !== null ? prev + delta : delta));
                        setLastUpdate(Date.now());
                        console.log("Delta received: ", delta);
                    }
                } catch (err) {
                    console.error("Invalid SSE JSON or missing delta:", err);
                }
            };

            es.onerror = evt => {
                console.warn(
                    '[SSE] connection error, will try to reconnect:',
                    evt,
                    'readyState:',
                    es.readyState
                );
                setStreamError(true);
            }
        }

        return () => {
            isMounted = false;
            if (es) {
                es.close();
            }
            console.log("SSE connection closed.");
        };
    }, []);

    const error = snapshotError || streamError;
    return { occupiedCount, error, snapshotError, streamError, lastUpdate };
}