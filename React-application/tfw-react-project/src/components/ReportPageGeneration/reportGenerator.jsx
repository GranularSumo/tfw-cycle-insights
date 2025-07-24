import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { unparse } from 'papaparse';
import { saveAs }  from 'file-saver';
import {ENDPOINTS} from '../../api.js';

export default function ReportGenerator({ filters, defaultName, fileName }) {
    const [loading, setLoading] = useState(false);

    const generate = async () => {
        setLoading(true);
        try {
            const payload = {
                stationIds:     filters.stationIds,
                includeCameras: filters.metrics.cameras,
                includeSensors: filters.metrics.sensors,
                start:          filters.dateRange.start.toISOString().slice(0,19),
                end:            filters.dateRange.end.toISOString().slice(0,19),
            };

            const resp = await fetch(ENDPOINTS.REPORT, {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify(payload),
            });

            // 2) throw on HTTP errors
            if (!resp.ok) {
                const errorText = await resp.text();
                throw new Error(`HTTP ${resp.status}: ${errorText}`);
            }

            const data = await resp.json();
            if (!Array.isArray(data)) {
                console.error('Unexpected response:', data);
                throw new Error('Report API did not return an array');
            }

            //Build a list of CSV columns dynamically
            const fields = ['stationName'];
            if (filters.metrics.cameras) {
                fields.push('cameraId', 'bikeCount');
            }
            if (filters.metrics.sensors) {
                fields.push('sensorId', 'isOn');
            }
            fields.push('timestamp'); // the event timestamp


            const csv  = unparse(data, {columns: fields, header: true});
                const name = fileName.trim() || defaultName;
                saveAs(new Blob([csv], { type:'text/csv;charset=utf-8;' }), name);
            }   catch (err) {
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