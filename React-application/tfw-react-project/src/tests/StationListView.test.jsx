import React from 'react';
import {render, screen} from '@testing-library/react';
import {it, expect } from 'vitest';
import { StationsContext } from '../contexts/StationsContext.js';
import { MemoryRouter } from 'react-router';
import StationListView from '../components/StationListView/StationListView.jsx';

function renderWithContext(value) {
    return render(
        <MemoryRouter>
            <StationsContext.Provider value={value}>
                <StationListView />
            </StationsContext.Provider>
        </MemoryRouter>
    );
}

it('shows loading state of stations table', () => {
    renderWithContext({ details: [], loading: true,  error: null });
    expect(screen.getByText(/Loading Stations/i)).toBeInTheDocument();
});

it('shows no-data message when list is empty', () => {
    renderWithContext({ details: [], loading: false, error: null });
    expect(screen.getByText(/No Stations Found/i)).toBeInTheDocument();
});

it('render table with a station row', () => {
    const sample = [{
        stationId: 1,
        stationName: 'Station 1',
        localAuthorityName: 'Local Authority 1',
        hasCameras: true,
        hasSensors: false,
        cameraCount: 4,
        sensorCount: 0,
    }];
    renderWithContext({details: sample, loading: false, error: null});
    expect(screen.getByRole('table')).toBeInTheDocument();

    expect(screen.getByText('Station 1')).toBeInTheDocument();
    expect(screen.getByText('Local Authority 1')).toBeInTheDocument();
    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    //Check that the link in the url references station1
    expect(screen.getByRole('link', {name: 'Station 1'})).toHaveAttribute('href', '/stations/1');
});