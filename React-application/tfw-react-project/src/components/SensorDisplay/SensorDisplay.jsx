import { useParams } from "react-router-dom";
import SensorList from "./SensorList.jsx";
import { useSensorStationOccupancyStream } from "../../hooks/useSensorStationOccupancyStream.jsx";
import "./SensorDisplay.css";

export default function SensorDisplay() {
    const {stationId} = useParams();
    const {occupancy, error} = useSensorStationOccupancyStream(stationId);

    if (error) return <p className="error">Connection error</p>;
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
                    <strong>
                      {new Date(occupancy.parkingLastOccupancyDate).toLocaleTimeString()}
                    </strong>
                </div>
            </div>
            <SensorList sensors={occupancy.sensorStatuses}/>
        </div>
    );
}
