import React from 'react';

export default function reportFilterSummary({filters}) {
    const {dateRange, stationIds, metrics} = filters;

    return (
        <div className="criteria-summary">
            <h3>Report Content summary</h3>
            <p>
                <strong>Date:</strong> {dateRange.start.toLocaleString()}
                &nbsp;&nbsp;{dateRange.end.toLocaleString()}
            </p>
            <p>
                <strong>Stations:</strong>{' '}
                {stationIds.length ? stationIds.join(', ') : 'All'}
            </p>
            <p>
                <strong>Metrics:</strong>{' '}
                {metrics.cameras ? 'Cameras ' : ''}
                {metrics.sensors ? 'Sensors' : ''}
            </p>
        </div>
    );
}
