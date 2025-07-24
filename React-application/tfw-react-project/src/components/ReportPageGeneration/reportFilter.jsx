import React from 'react';
import DateTimeRangeFilter from "../Filters/DateTimeRangeFilter/dateTimeRangeFilter.jsx";
import StationFilter from "../Filters/stationFilter/stationFilter.jsx";
import MetricsFilter from "../Filters/MetricsFilter/metricsFilter.jsx";

export default function ReportsPageFilter({filters, onFilterChange}) {
    return (
        <div className="report-filters">
            <div className="filter-row">
                <label>Date/Time Range:</label>
                <DateTimeRangeFilter
                    value={filters.dateRange}
                    onChange={r => onFilterChange('dateRange', r)}
                />
            </div>
            <div className="row">
                <label>Stations: </label>
                <StationFilter
                    multiple
                    value={filters.stationIds}
                    onChange={ids => onFilterChange('stationIds', ids)}
                />
            </div>
            <div className="row">
                <label>Metrics: </label>
                <MetricsFilter
                    value={filters.metrics}
                    onChange={m => onFilterChange('metrics', m)}
                />
            </div>
        </div>
    );
}