import React from 'react';
import './metricsFilter.css';

export default function MetricsFilter({ value, onChange }) {
    const toggle = key => onChange({ ...value, [key]: !value[key] });

    return (
        <div className="metrics-filter">
            <label>
                <input
                    type="checkbox"
                    checked={!!value.cameras}
                    onChange={() => toggle('cameras')}
                /> Cameras
            </label>
            <label>
                <input
                    type="checkbox"
                    checked={!!value.sensors}
                    onChange={() => toggle('sensors')}
                /> Sensors
            </label>
        </div>
    );
}