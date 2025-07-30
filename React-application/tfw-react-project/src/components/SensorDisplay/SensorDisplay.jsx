import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import SensorList from './SensorList.jsx';
import {ENDPOINTS} from '../../api.js';
import './SensorDisplay.css';

export default function SensorDisplay() {
    const { stationId } = useParams();
    const [occupancy, setOccupancy] = useState(null);
    const [error, setError] = useState(null);


    useEffect(() => {
        if (!stationId) return;

        // 1) Open SSE connection
        const es = new EventSource(ENDPOINTS.OCCUPANCY_STREAM(stationId));

        // 2) On first message and every subsequent one, parse full occupancy
        es.onmessage = (e) => {
            try {
                const dto = JSON.parse(e.data);
                setOccupancy(dto);
            } catch (err) {
                console.error('Invalid SSE JSON:', err);
            }
        };

        es.onerror = (err) => {
            console.error('SSE error', err);
            setError('Connection lost—retrying…');
            es.close();
            // could implement exponential backoff + reconnect logic here
        };

        return () => es.close();
    }, [stationId]);

    if (error) return <p className="error">{error}</p>;

    if (!occupancy) return <p>Loading…</p>;

    return (
        <div className={"sensor-display"}>
            <h1>Station {stationId}</h1>
            <div className={"station-summary"}>
                <div className="summary-item">
                    <span>Total bays:</span>
                    <strong>{occupancy.parkingCapacityTotal}</strong>
                </div>
                <div className="summary-item">
                    <span>Free bays:</span>
                    <strong>{occupancy.parkingFreeSpace}</strong>
                </div>
                <div className="summary-item">
                    <span>Occupied bays:</span>
                    <strong>{occupancy.parkingOccupied}</strong>
                </div>
                <div className="summary-item">
                    <span>Last update:</span>
                    <strong>{new Date(occupancy.parkingLastOccupancyDate).toLocaleTimeString()}</strong>
                </div>
            </div>
            <SensorList sensors={occupancy.sensorStatuses}/>
        </div>
    );
}