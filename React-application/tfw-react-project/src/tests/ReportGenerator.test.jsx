import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import {ENDPOINTS} from "../api.js";

//Mock api and saveAs file-saver call
vi.mock('file-saver', () => ({saveAs: vi.fn}));
import * as fileSaver from 'file-saver';
vi.mock('../api.js', () => ({ENDPOINTS: {REPORT: '/report'}}));

import ReportGenerator from "../components/ReportPageGeneration/reportGenerator.jsx";

describe('ReportGenerator', () => {
    //Parsing filled filters
    const validFilters = {
        metrics: { cameras: true, sensors: false },
        dateRange: { start: new Date('2025-01-01T00:00:00'), end: new Date('2025-01-02T00:00:00') },
        stationIds: [1]
    };

    let fetchMock;

    beforeEach(() => {
        fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);
        vi.spyOn(window, 'alert').mockImplementation(() => {});
        vi.spyOn(fileSaver, 'saveAs').mockImplementation(() => {});

    });

    it('show all validation errors when filters are incomplete/ not selected', () => {
        render(
            <ReportGenerator
                filters={{ metrics: {}, dateRange: {}, stationIds: [] }}
                defaultName="mock.csv"
                fileName=""
            />
        );
        fireEvent.click(screen.getByRole('button', { name: /Download CSV/i }));
        expect(screen.getByText(/Select at least one metric/)).toBeInTheDocument();
        expect(screen.getByText(/Both a start and end date/)).toBeInTheDocument();
        expect(screen.getByText(/At least one station/)).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('fetches and save CSV when filters are valid and returns payload with expected headers', async () => {
        const blob = new Blob(['a,b,c']);
        fetchMock.mockResolvedValue({ ok: true, blob: () => Promise.resolve(blob) });

        render(
            <ReportGenerator
                filters={validFilters}
                defaultName="default.csv"
                fileName="thisFileName"
            />
        );

        fireEvent.click(screen.getByRole('button', { name: /Download CSV/i }));

        //Check that payload is saved
        await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith( '/report',
            expect.objectContaining({
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'text/csv'
            },
                body: JSON.stringify({
                    stationIds: validFilters.stationIds,
                    includeCameras: validFilters.metrics.cameras,
                    includeSensors: validFilters.metrics.sensors,
                    start: validFilters.dateRange.start.toISOString().slice(0, 19),
                    end: validFilters.dateRange.end.toISOString().slice(0, 19),
                }),
            })
        );
        });
        await waitFor(() => expect(fileSaver.saveAs).toHaveBeenCalledWith(blob, 'thisFileName.csv'));
    });
});
