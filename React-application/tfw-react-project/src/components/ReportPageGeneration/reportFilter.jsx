import React from 'react';
import DateTimeRangeFilter from "../Filters/DateTimeRangeFilter/dateTimeRangeFilter.jsx";

export default function ReportsPageFilter({filter, onFilterChange}) {
    return (
        <div className="report-filters">
            <div className="filter-row">
                <label>Date/Time Range:</label>
                <DateTimeRangeFilter
                    value={filter.dateRange}
                    onChange={r => onFilterChange('dateRange', r)}
                />
            </div>
        </div>
    );
}