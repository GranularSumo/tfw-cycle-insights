import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock child filter components
vi.mock('../components/Filters/DateTimeRangeFilter/dateTimeRangeFilter.jsx', () => ({
    default: ({ onChange }) => (
        <button data-testid="mock-date-filter" onClick={() => onChange({ start: '2025-01-01', end: '2025-01-07' })}>
            DateFilter
        </button>
    ),
}));
vi.mock('../components/Filters/MetricsFilter/metricsFilter.jsx', () => ({
    default: ({ value, onChange }) => (
        <button data-testid="mock-metrics-filter" onClick={() => onChange({ ...value, cameras: !value.cameras })}>
            MetricsFilter
        </button>
    ),
}));
vi.mock('../components/Filters/stationFilter/stationFilter.jsx', () => ({
    default: ({ onChange, onClose }) => (
        <div data-testid="mock-station-filter">
            <button data-testid="apply-stations" onClick={() => { onChange([1, 2]); onClose(); }}>
                Apply
            </button>
        </div>
    ),
}));

import ReportsPageFilter from '../components/ReportPageGeneration/reportFilter.jsx';

describe('ReportsPageFilter', () => {
    const stations = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }];
    let filters;
    let onFilterChange;
    const renderComponent = () =>
        render(
            <ReportsPageFilter stations={stations} filters={filters} onFilterChange={onFilterChange} />
        );

    beforeEach(() => {
        filters = {
            dateRange: { start: null, end: null },
            metrics: { cameras: false, sensors: false },
            stationIds: [],
        };
        onFilterChange = vi.fn();
    });

    it('renders labels and buttons', () => {
        renderComponent();
        expect(screen.getByText('Date/Time Range:')).toBeInTheDocument();
        expect(screen.getByText('Select Stations (0 selected)')).toBeInTheDocument();
        expect(screen.getByText('Metrics:')).toBeInTheDocument();
    });

    it.each([
        ['mock-date-filter', 'dateRange', { start: '2025-01-01', end: '2025-01-07' }],
        ['mock-metrics-filter', 'metrics', { cameras: true, sensors: false }],
    ])('calls onFilterChange when %s is clicked', (testId, key, value) => {
        renderComponent();
        fireEvent.click(screen.getByTestId(testId));
        expect(onFilterChange).toHaveBeenCalledWith(key, value);
    });

    it('opens and applies station selection', () => {
        renderComponent();
        fireEvent.click(screen.getByText(/Select Stations/));
        fireEvent.click(screen.getByTestId('apply-stations'));
        expect(onFilterChange).toHaveBeenCalledWith('stationIds', [1, 2]);
        expect(screen.queryByTestId('mock-station-filter')).toBeNull();
    });
});
