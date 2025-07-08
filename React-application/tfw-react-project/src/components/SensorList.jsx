import SensorItem from './SensorItem.jsx';

export default function SensorList({ sensors }) {
    return (
        <ul>
            {sensors.map(s => (
                <SensorItem key={s.sensorId} sensor={s} />
            ))}
        </ul>
    );
}