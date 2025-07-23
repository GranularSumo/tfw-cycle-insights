import React, { useState, useMemo, useEffect } from 'react';
import ReportFilter from '../../components/ReportPageGeneration/reportFilter.jsx';

export default function ReportsPage() {
    const [filter, setFilter] = useState({
        dateRange: {start: new Date(), end: new Date()},
    });

    //Generate default filename
    const defaultName = useMemo(() => {
        const s = filter.dateRange.start.toISOString().slice(0, 10);
        const e = filter.dateRange.end.toISOString().slice(0, 10);
        return `station_${s}_to_${e}.csv`;
    }, [filter.dateRange]);

//Let user edit filename
    const [fileName, setFileName] = useState(defaultName);

//Keep filename the same unless the user has typed a custom name
    useEffect(() => {
        setFileName(prev =>
            prev === defaultName || prev.trim() === ''
                ? defaultName
                : prev
        );
    }, [defaultName]);

    return (
        <div className="report-page">
            <h1>Generate Reports Page</h1>
        </div>
    )
}