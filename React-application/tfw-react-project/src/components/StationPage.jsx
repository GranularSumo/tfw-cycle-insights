import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import SensorList from './SensorList.jsx';

export default function StationPage() {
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
        <div>
            <h1>Station {id}</h1>
            <p>Total bays: {occupancy.parkingCapacityTotal}</p>
            <p>Free bays: {occupancy.parkingFreeSpace}</p>
            <p>Last update: {new Date(occupancy.parkingLastOccupancyDate).toLocaleTimeString()}</p>
            <SensorList sensors={occupancy.sensorStatuses} />
        </div>
    );
}