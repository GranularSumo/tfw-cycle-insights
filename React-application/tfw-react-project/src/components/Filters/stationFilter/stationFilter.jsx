import React, {useEffect, useState} from 'react';
import {ENDPOINTS} from "../../../api.js";
import './stationFilter.css';

export default function StationFilter({ value, onChange, multiple = false}) {
    const [options, setOptions] = useState([]);

    useEffect(() => {
        fetch(ENDPOINTS.DETAILS)
            .then (res => res.json())
            .then(setOptions)
            .catch(console.error);
    }, []);

    const selection= e => {
        const selected = Array.from(e.target.selectedOptions)
            .map(o => Number(o.value));
        // if multiple, pass array; otherwise take first or empty string
        onChange(multiple ? selected : (selected[0] || ''));
    };

    return (
        <select
            multiple={multiple}
            value={value}
            onChange={selection}
            className="station-filter"
        >
            {!multiple && <option value="">— Select a station —</option>}
            {options.map(s => (
                <option key={s.stationId} value={s.stationId}>
                    {s.stationName}
                </option>
            ))}
        </select>
    );
}