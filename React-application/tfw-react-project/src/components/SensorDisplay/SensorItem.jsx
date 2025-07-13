export default function SensorItem({ sensor }) {
    return (
        <tr className={rowClass}>
            <td>{sensor.name}</td>
            <td>{sensor.isOn ? 'Occupied' : 'Free'}</td>
            <td>{sensor.lastUpdated ? new Date(sensor.lastUpdated).toLocaleTimeString() : 'N/A'}</td>
        </tr>
    );
}