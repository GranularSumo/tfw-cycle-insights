import React, {useContext} from 'react';
import {StationsContext} from '../../contexts/StationsContext.js'
import './reportSummary.css'

export default function ReportFilterSummary({filters}) {
    const {dateRange, stationIds, metrics} = filters;
    const { stations } = useContext(StationsContext);

    // Convert selected IDs to station names
    const selectedStationNames = stationIds
        .map(id => stations.find(s => s.id === id)?.name)
        .filter(Boolean); // removes undefined/null if station not found

    return (
        <div className="criteria-summary">
            <h3>Report Content summary</h3>
            <div className="summary-dates">
                <p>
                    <strong>Start Date:</strong> {dateRange.start.toLocaleDateString()} &nbsp;
                    <strong>Time:</strong> {dateRange.start.toLocaleTimeString()}
                </p>
                <p>
                    <strong>End Date:</strong> {dateRange.end.toLocaleDateString()} &nbsp;
                    <strong>Time:</strong> {dateRange.end.toLocaleTimeString()}
                </p>
            </div>
                <div className="station-summary-list">
                    <strong>Stations:</strong>
                    <div className="station-names">
                        {selectedStationNames.length > 0 ? (
                            selectedStationNames.map(name => (
                                <span key={name} className="station-badge">{name}</span>
                            ))
                        ) : (
                            <span className="station-empty">Empty</span>
                        )}
                    </div>
                </div>

            <p>
                <strong>Metrics:</strong>{' '}
                {metrics.cameras ? 'Cameras ' : ''}
                {metrics.cameras && metrics.sensors ? ', ' : ' '}
                {metrics.sensors ? 'Sensors' : ''}
            </p>
        </div>
    );
}
