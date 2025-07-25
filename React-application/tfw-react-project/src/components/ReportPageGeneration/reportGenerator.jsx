import React, { useState } from 'react';
import { saveAs }  from 'file-saver';
import {ENDPOINTS} from '../../api.js';

export default function ReportGenerator({ filters, defaultName, fileName }) {
    const [loading, setLoading] = useState(false);

    // At least one of cameras or sensors must be selected
    const hasMetrics = !!(filters.metrics.cameras || filters.metrics.sensors);
    // Both dates must be non‐null
    const hasDates   = !!(filters.dateRange.start && filters.dateRange.end);

    const generate = async () => {
        if (!hasMetrics || !hasDates) {
            // Should never happen if button is disabled, but just in case:
            alert(
                !hasMetrics
                    ? "Please select at least one metric (Cameras or Sensors)."
                    : "Please choose both a start and end date."
            );
            return;
        }
        setLoading(true);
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
                    'Accept':       'text/csv'},
                body: JSON.stringify(payload),
            });

            // throw on HTTP errors
            if (!resp.ok) {
                const errorText = await resp.text();
                throw new Error(`HTTP ${resp.status}: ${errorText}`);
            }

            if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${await resp.text()}`);
            const blob = await resp.blob();
            saveAs(blob, fileName.trim() || defaultName);

        } catch (err) {
            console.error(err);
            alert('Failed to generate report: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {!hasMetrics && (
                <p style={{ color: "red" }}>Select at least one metric.</p>
            )}
            {!hasDates && (
                <p style={{ color: "red" }}>Both start and end dates are required.</p>
            )}
            <button onClick={generate}
                    disabled={loading || !hasMetrics || !hasDates}>
                {loading ? 'Generating…' : 'Download CSV'}
            </button>
        </div>
    );
}