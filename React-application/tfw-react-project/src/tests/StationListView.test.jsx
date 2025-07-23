import React from 'react';
import {render, screen} from '@testing-library/react';
import {it, expect } from 'vitest';
import { StationsContext } from '../contexts/StationsContext.js';
import { MemoryRouter } from 'react-router';
import StationListView from '../components/StationListView/StationListView.jsx';
import {StationTableLiveDataCollection} from '../components/ReactIcons/StationTableLiveDataIcons.jsx';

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
    expect(screen.getByTitle('Cameras')).toBeInTheDocument();
    expect(screen.queryByTitle('Sensors')).not.toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    //Check that the link in the url references station1
    expect(screen.getByRole('link', {name: 'Station 1'})).toHaveAttribute('href', '/stations/1');
});

it('shows both camera and sensor icons when both props are true', () => {
    render(<StationTableLiveDataCollection hasCameras={true} hasSensors={true}/>);

    //See icons by searching that their given titles exist
    expect(screen.getByTitle('Cameras')).toBeInTheDocument();
    expect(screen.getByTitle('Sensors')).toBeInTheDocument();
});

it('shows both camera and sensor icons when both props are true', () => {
    render(<StationTableLiveDataCollection hasCameras={true} hasSensors={true}/>);

    //See icons by searching that their given titles exist
    expect(screen.getByTitle('Cameras')).toBeInTheDocument();
    expect(screen.getByTitle('Sensors')).toBeInTheDocument();
});

it('shows only camera icon when camera is true and sensor false', () => {
    render(<StationTableLiveDataCollection hasCameras={true} hasSensors={false}/>);

    //See icons by searching that their given titles exist
    expect(screen.getByTitle('Cameras')).toBeInTheDocument();
    expect(screen.queryByTitle('Sensors')).toBeNull();
});

it('shows only sensor icon when sensor is true and camera false', () => {
    render(<StationTableLiveDataCollection hasCameras={false} hasSensors={true}/>);

    //See icons by searching that their given titles exist
    expect(screen.queryByTitle('Cameras')).toBeNull();
    expect(screen.getByTitle('Sensors')).toBeInTheDocument();
});

it('shows error message when no cameras or sensors found', () => {
    render(<StationTableLiveDataCollection hasCameras={false} hasSensors={false}/>);

    const fallbackMessage = screen.getByText('No devices');

    expect(fallbackMessage).toBeInTheDocument();

    //See icons by searching that their given titles exist
    expect(screen.queryByTitle('Cameras')).toBeNull();
    expect(screen.queryByTitle('Sensors')).toBeNull();
});