import React, {useState} from 'react';
import DateTimeRangeFilter from "../Filters/DateTimeRangeFilter/dateTimeRangeFilter.jsx";
import StationFilter from "../Filters/stationFilter/stationFilter.jsx";
import MetricsFilter from "../Filters/MetricsFilter/metricsFilter.jsx";

export default function ReportsPageFilter({stations, filters, onFilterChange}) {
    const [modalOpen, setModalOpen] = useState(false);

    return (
        <div className="report-filters">
            <div className="filter-row">
                <label>Date/Time Range:</label>
                <DateTimeRangeFilter
                    value={filters.dateRange}
                    onChange={r => onFilterChange('dateRange', r)}
                />
            </div>

            <div className="filter-row">
                <label>Stations:</label>
                <button onClick={() => setModalOpen(true)}>
                    Select Stations ({filters.stationIds.length} selected)
                </button>
            </div>

            <div className="row">
                <label>Metrics: </label>
                <MetricsFilter
                    value={filters.metrics}
                    onChange={m => onFilterChange('metrics', m)}
                />
            </div>

            {modalOpen && stations.length > 0 && (
                <StationFilter
                    stations={stations}
                    selectedIds={filters.stationIds}
                    onChange={(ids) => onFilterChange('stationIds', ids)}
                    onClose={() => setModalOpen(false)}
                />
            )}
        </div>
    );
}