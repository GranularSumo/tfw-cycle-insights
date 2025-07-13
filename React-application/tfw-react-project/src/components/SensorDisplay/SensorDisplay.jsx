import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import SensorList from './SensorList.jsx';
import './SensorDisplay.css';

export default function SensorDisplay() {
    const { id } = useParams();
    const [occupancy, setOccupancy] = useState(null);

    useEffect(() => {
        let cancelled = false;
        async function load() {
            const res = await fetch(`http://localhost:8080/api/stations/${id}/sensors/occupancy`);
            if (!cancelled && res.ok) {
                setOccupancy(await res.json());
            }
        }
        load();
        const timer = setInterval(load, 5000); // trigger every 5 secs
        return () => { cancelled = true; clearInterval(timer); };
    }, [id]);

    if (!occupancy) return <p>Loading…</p>;

    return (
        <div className={"sensor-display"}>
            <h1>Station {id}</h1>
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