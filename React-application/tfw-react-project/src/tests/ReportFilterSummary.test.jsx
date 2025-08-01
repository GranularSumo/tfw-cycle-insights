import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it } from 'vitest';

import ReportFilterSummary from '../components/ReportPageGeneration/reportFilterSummary.jsx';
import { StationsContext } from '../contexts/StationsContext.js';

const renderWithStations = (stations, filters) => {
    render(
        <StationsContext.Provider value={{ stations }}>
            <ReportFilterSummary filters={filters} />
        </StationsContext.Provider>
    );
};

describe('ReportFilterSummary', () => {
    const startDate = new Date('2025-07-01T10:15:20');
    const endDate = new Date('2025-07-05T12:14:16');
    const filters = {
        dateRange: { start: startDate, end: endDate },
        stationIds: [1, 3],
        metrics: { cameras: true, sensors: false },
    };
    const stations = [
        { id: 1, name: 'Station A' },
        { id: 2, name: 'Station B' },
        { id: 3, name: 'Station C' },
    ];

    it('displays formatted start and end date/time', () => {
        renderWithStations(stations, filters);
        //Get summary-dates className container
        const summaryDates = screen.getByText('Report Content summary').parentElement.querySelector('.summary-dates');
        expect(summaryDates).toHaveTextContent(startDate.toLocaleDateString());
        expect(summaryDates).toHaveTextContent(startDate.toLocaleTimeString());
        expect(summaryDates).toHaveTextContent(endDate.toLocaleDateString());
        expect(summaryDates).toHaveTextContent(endDate.toLocaleTimeString());
    });

    it('renders selected station names and hides unselected', () => {
        renderWithStations(stations, filters);
        expect(screen.getByText('Station A')).toHaveClass('station-badge');
        expect(screen.getByText('Station C')).toHaveClass('station-badge');
        expect(screen.queryByText('Station B')).toBeNull();
    });

    it('shows "Empty" when no stations selected', () => {
        renderWithStations(stations, { ...filters, stationIds: [] });
        expect(screen.getByText('Empty')).toHaveClass('station-empty');
    });

    it('shows only Cameras when cameras selected', () => {
        renderWithStations(stations, filters);
        const metricsParagraph = screen.getByText('Metrics:').closest('p');
        expect(metricsParagraph).toHaveTextContent('Metrics: Cameras');
    });

    it('shows only Sensors when sensors selected', () => {
        renderWithStations(stations, { ...filters, metrics: { cameras: false, sensors: true } });
        const metricsParagraph = screen.getByText('Metrics:').closest('p');
        expect(metricsParagraph).toHaveTextContent('Metrics: Sensors');
    });

    it('shows both metrics when both selected', () => {
        renderWithStations(stations, { ...filters, metrics: { cameras: true, sensors: true } });
        const metricsParagraph = screen.getByText('Metrics:').closest('p');
        expect(metricsParagraph).toHaveTextContent('Metrics: Cameras , Sensors');
    });
});
