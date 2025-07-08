export default function SensorItem({ sensor }) {
    return (
        <li>
            {sensor.name} — {sensor.isOn ? 'Occupied' : 'Free'}{' '}
            <small>({sensor.lastUpdated && new Date(sensor.lastUpdated).toLocaleTimeString()})</small>
        </li>
    );
}