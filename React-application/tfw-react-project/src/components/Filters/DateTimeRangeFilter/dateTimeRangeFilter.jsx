import React, {useEffect, useState} from 'react';
import DatePicker from 'react-datepicker';
import {
    subDays,
    startOfDay,
    endOfDay,
    startOfMonth,
    startOfYear,
    endOfToday
}
from 'date-fns';
import 'react-datepicker/dist/react-datepicker.css';
import './dateTimeRangeFilter.css';

const GROUPS = [

        {
        label: 'Last 7 days',
        range: () => ({
             start: subDays(startOfDay(new Date()), 7),
             end: endOfToday(),
        }),
    },
        {
            label: 'This Month',
            range: () => ({
                start: startOfMonth(new Date()),
                end: endOfToday(),
        }),
    },
        {
            label: 'This Year',
            range: () => ({
                start: startOfYear(new Date()),
                end: endOfToday(),
        }),
    },
];

export default function DateTimeRangeFilter({value, onChange}) {
    const defaultDateValues = {
        start: value?.start ?? subDays(startOfDay(new Date()), 7),
        end: value?.end ?? endOfDay(new Date()),
    };
    const [range, setRange] = useState(defaultDateValues);

    const { start, end } = range;

    useEffect(() => {
        onChange(range);
    }, [start, end, onChange]);

    return (
        <fieldset className="date-time-range-filter">
            {/*<legend>Date &amp; Time Range</legend>*/}

            <div className="presets">
                {GROUPS.map(({label , range: fn}) => (
                    <button
                        key={label}
                        type="button"
                        className="preset-btn"
                        onClick={() => setRange(fn())}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <div className="pickers">
                <label className="picker">
                    From:
                    <DatePicker
                        selected={start}
                        onChange={d => d && setRange(r => ({...r, start: d}))}
                        showTimeSelect
                        showTimeInput
                        timeFormat="HH:mm:ss"
                        dateFormat="yyyy-MM-dd HH:mm:ss"
                        timeIntervals={15}
                        showMonthDropdown
                        showYearDropdown
                        dropdownMode="select"
                        maxDate={end}
                    />
                </label>

                <label className="picker">
                    To:
                    <DatePicker
                        selected={end}
                        onChange={d => d && setRange(r => ({...r, end: d}))}
                        showTimeSelect
                        showTimeInput
                        timeFormat="HH:mm:ss"
                        dateFormat="yyyy-MM-dd HH:mm:ss"
                        showMonthDropdown
                        showYearDropdown
                        timeIntervals={15}
                        dropdownMode="select"
                        minDate={start}
                        maxDate={new Date()}
                    />
                </label>
            </div>
        </fieldset>
    );
}
