import SensorItem from './SensorItem.jsx';
import './SensorList.css';

export default function SensorList({ sensors }) {
    if (!sensors || sensors.length === 0) {
        return <p>No sensor data yet — waiting for updates...</p>;
    }
    return (
        <table className="sensor-table">
            <thead>
            <tr>
                <th>Sensor ID</th>
                <th>Name</th>
                <th>Status</th>
                <th>Last Updated</th>
            </tr>
            </thead>
            <tbody>
            {sensors.map(sensor => (
                <tr key={sensor.sensorId} className="sensor-table-row">
                    <td>{sensor.sensorId}</td>
                    <td>{sensor.name}</td>
                    <td>{sensor.isOn ? 'Occupied' : 'Free'}</td>
                    <td>{sensor.lastUpdated && new Date(sensor.lastUpdated).toLocaleTimeString()}</td>
                </tr>
            ))}
            </tbody>
        </table>
    );
}