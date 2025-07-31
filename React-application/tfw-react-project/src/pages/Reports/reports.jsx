import React, {useState, useMemo, useEffect, useContext, useCallback} from 'react';
import ReportFilter from '../../components/ReportPageGeneration/reportFilter.jsx';
import ReportFilterSummary from '../../components/ReportPageGeneration/reportFilterSummary.jsx';
import FileNameInput from '../../components/Filters/FileNameInput/fileNameInput.jsx';
import ReportGenerator from '../../components/ReportPageGeneration/reportGenerator.jsx';
import {StationsContext} from '../../contexts/StationsContext.js';

export default function ReportsPage() {
    //Get stations list
    const {
        stations,
        loading: stationsLoading,
        error: stationsError
    } = useContext(StationsContext);


    const [filters, setFilters] = useState({
        stationIds: [],
        metrics: { cameras: true, sensors: false },
        dateRange: {start: new Date(), end: new Date()},
    });

    const handleFilterChange = useCallback(
    (key, value) => setFilters(f => ({ ...f, [key]: value })), []
    );

    //Generate default filename
    const defaultName = useMemo(() => {
        const s = filters.dateRange.start.toISOString().slice(0, 10);
        const e = filters.dateRange.end.toISOString().slice(0, 10);
        return `station_${s}_to_${e}`;
    }, [filters.dateRange]);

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

    // show loading / error states for stations
    if (stationsLoading) {
        return <p>Loading stations…</p>
    }
    if (stationsError) {
        return <p>Error loading stations: {stationsError.message}</p>
    }

    return (
        <div className="report-page">
            <h1>Generate Reports Page</h1>

            <ReportFilter
                stations={stations}
                filters={filters}
                onFilterChange={handleFilterChange}
            />

            <ReportFilterSummary
                stations={stations}
                filters={filters} />

            <FileNameInput
                fileName={fileName}
                defaultName={defaultName}
                onFileNameChange={setFileName}
            />
            <ReportGenerator
                filters={filters}
                defaultName={defaultName}
                fileName={fileName}
            />
        </div>
    );
}