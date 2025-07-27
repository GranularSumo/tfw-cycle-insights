import React from 'react';
import { render, screen } from '@testing-library/react';
import "@testing-library/jest-dom";
import { describe, it, expect, vi } from 'vitest';

// declare Mock child components
//calls the component and replaces it with a <div>
vi.mock('../components/ReportPageGeneration/reportFilter.jsx', () => ({
    default: () => <div data-testid="report-filter" />
}));
vi.mock('../components/ReportPageGeneration/reportFilterSummary.jsx', () => ({
    default: () => <div data-testid="report-filter-summary" />
}));
vi.mock('../components/Filters/FileNameInput/fileNameInput.jsx', () => ({
    default: () => <div data-testid="filename-input" />
}));
vi.mock('../components/ReportPageGeneration/reportGenerator.jsx', () => ({
    default: () => <div data-testid="report-generator" />
}));

//Ran after vi.mock to ensure it loads the mock components and not the real one
import ReportsPage from '../pages/Reports/reports.jsx';
import { StationsContext } from '../contexts/StationsContext.js';

// Help to render reports within StationsContext stations
const renderWithContext = (contextValue) =>
    render(
        <StationsContext.Provider value={contextValue}>
            <ReportsPage />
        </StationsContext.Provider>
    );

describe('ReportsPage', () => {
    it('shows loading state for stations', () => {
        renderWithContext({ stations: [], loading: true, error: null });
        expect(screen.getByText(/Loading stations…/)).toBeInTheDocument();
    });

    it('shows error state when loading stations fails', () => {
        const error = new Error('Failed');
        renderWithContext({ stations: [], loading: false, error: error });
        expect(screen.getByText(/Error loading stations/)).toHaveTextContent(
            'Error loading stations: Failed'
        );
    });

    it('renders main content when find mocked div id', () => {
        renderWithContext({ stations: [{ id: 1, name: 'Station A' }], loading: false, error: null });

        expect(screen.getByText('Generate Reports Page')).toBeInTheDocument();
        expect(screen.getByTestId('report-filter')).toBeInTheDocument();
        expect(screen.getByTestId('report-filter-summary')).toBeInTheDocument();
        expect(screen.getByTestId('filename-input')).toBeInTheDocument();
        expect(screen.getByTestId('report-generator')).toBeInTheDocument();
    });
});
