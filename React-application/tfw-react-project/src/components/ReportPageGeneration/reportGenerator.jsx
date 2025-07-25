import React, { useState } from 'react';
import { saveAs }  from 'file-saver';
import {ENDPOINTS} from '../../api.js';

export default function ReportGenerator({ filters, defaultName, fileName }) {
    const [loading, setLoading] = useState(false);

    const generate = async () => {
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
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(payload),
            });

            // throw on HTTP errors
            if (!resp.ok) {
                const errorText = await resp.text();
                throw new Error(`HTTP ${resp.status}: ${errorText}`);
            }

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
        <button onClick={generate} disabled={loading}>
            {loading ? 'Generating…' : 'Download CSV'}
        </button>
    );
}