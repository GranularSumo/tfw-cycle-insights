import React, {useState, useCallback} from 'react';
import DateTimeRangeFilter from "../Filters/DateTimeRangeFilter/dateTimeRangeFilter.jsx";
import StationFilter from "../Filters/stationFilter/stationFilter.jsx";
import MetricsFilter from "../Filters/MetricsFilter/metricsFilter.jsx";
import './reportFilter.css';

export default function ReportsPageFilter({stations, filters, onFilterChange}) {
    const [modalOpen, setModalOpen] = useState(false);

    // These handlers never change identity across renders:
    // Prevents re-rendering unless the filter changes
    //'range' is the new start and end dates selected
    const handleDateChange = useCallback(
        r => onFilterChange('dateRange', r),
    [onFilterChange]
    );

    //'metrics' is the updated metrics selection object
    const handleMetricsChange = useCallback(
       m => onFilterChange('metrics', m),
    [onFilterChange]
    );

    //'selectedIds' is the array of station IDs chosen in the modal
    const handleStationChange = useCallback(
       ids => onFilterChange('stationIds', ids),
    [onFilterChange]
    );

    return (
        <div className="report-filters">
            <div className="filter-row">
                <strong><label>Date/Time Range:</label></strong>
                <DateTimeRangeFilter
                    value={filters.dateRange}
                    onChange={handleDateChange}
                />
            </div>

            <div className="filter-row">
               <strong><label>Stations:</label></strong>
                <button className="select-stations-btn"
                        onClick={() => setModalOpen(true)}>
                    Select Stations ({filters.stationIds.length} selected)
                </button>
            </div>

            <div className="filter-row">
                <strong><label>Metrics: </label></strong>
                <MetricsFilter
                    value={filters.metrics}
                    onChange={handleMetricsChange}
                />
            </div>

            {modalOpen && stations.length > 0 && (
                <StationFilter
                    stations={stations}
                    selectedIds={filters.stationIds}
                    onChange={handleStationChange}
                    onClose={() => setModalOpen(false)}
                />
            )}
        </div>
    );
}