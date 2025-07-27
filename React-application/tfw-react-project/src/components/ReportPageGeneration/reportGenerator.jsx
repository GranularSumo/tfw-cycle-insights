import React, { useState } from 'react';
import { saveAs }  from 'file-saver';
import {ENDPOINTS} from '../../api.js';
import './reportGenerator.css';

export default function ReportGenerator({ filters, defaultName, fileName }) {
    const [loading, setLoading] = useState(false);
    const [triedSubmit, setTriedSubmit] = useState(false);


    // validation flags for error checks
    const hasMetrics = filters.metrics.cameras || filters.metrics.sensors;
    const hasDates   = filters.dateRange.start && filters.dateRange.end;
    const hasStation = filters.stationIds.length > 0;

    //compile all errors
    const hasError   = !hasMetrics || !hasDates || !hasStation;


    const generate = async () => {
        setTriedSubmit(true);

        if (hasError) {
            return;
        }
        setLoading(true);

        //Payload of parameters for filter values
        try {
            const payload = {
                stationIds: filters.stationIds,
                includeCameras: filters.metrics.cameras,
                includeSensors: filters.metrics.sensors,
                start: filters.dateRange.start.toISOString().slice(0, 19),
                end: filters.dateRange.end.toISOString().slice(0, 19),
            };

            const resp = await fetch(ENDPOINTS.REPORT, {
                method: 'POST',
                headers: {'Content-Type': 'application/json',
                            'Accept': 'text/csv'},
                body: JSON.stringify(payload),
            });

            // throw on HTTP errors
            if (!resp.ok) {
                const errorText = await resp.text();
                throw new Error(`HTTP ${resp.status}: ${errorText}`);
            }

            if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${await resp.text()}`);
            const blob = await resp.blob()

            const base = fileName.trim() || defaultName.replace('.csv', '');
            const outName = base.toLowerCase().endsWith('.csv')
                ? base
                : `${base}.csv`;
            saveAs(blob, outName);

        } catch (err) {
            console.error(err);
            alert('Failed to generate report: ' + 'Data unavailable for selected parameters');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {triedSubmit && hasError && (
                <ul className="error-list">
                    {!hasMetrics && <li>Select at least one metric (Cameras or Sensors).</li>}
                    {!hasDates && <li>Both a start and end date/time must be chosen.</li>}
                    {!hasStation && <li>At least one station must be selected.</li>}
                </ul>
            )}

            <button onClick={generate}
                    className={loading || hasError ? 'disabled-button' : ''}
                    disabled={loading}
            >
                {loading ? 'Generating…' : 'Download CSV'}
            </button>
        </div>
    );
}