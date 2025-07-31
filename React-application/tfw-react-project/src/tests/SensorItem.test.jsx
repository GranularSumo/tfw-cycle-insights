import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, afterEach, test, expect } from 'vitest';
import { vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SensorDisplay from '../components/SensorDisplay/SensorDisplay.jsx';

//Define Mock data for Mock Occupancy Summary test
const mockData = {
    parkingCapacityTotal: 100,
    parkingFreeSpace: 25,
    parkingOccupied: 75,
    parkingLastOccupancyDate: new Date().toISOString(),
    sensorStatuses: [],
};

beforeEach(() => {
    globalThis.fetch = vi.fn(() =>
        Promise.resolve({
            ok: true,
            json: () => Promise.resolve(mockData),
        }),
    );
});

afterEach(() => {
    vi.resetAllMocks();
});

test('renders initial route loading', () => {
    render(
        <MemoryRouter initialEntries={['/stations/1']}>
            <Routes>
                <Route path="/stations/:stationId" element={<SensorDisplay />} />
            </Routes>
        </MemoryRouter>,
    );
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
});

test('Mock occupancy summary displayed in SensorDisplay, mock loading', async () => {
    render(
        <MemoryRouter initialEntries={['/stations/1']}>
            <Routes>
                <Route path="/stations/:stationId" element={<SensorDisplay />} />
            </Routes>
        </MemoryRouter>
    );

    await waitFor(() => {
        expect(screen.getByText('Total bays:')).toBeInTheDocument();
        expect(screen.getByText('100')).toBeInTheDocument();
        expect(screen.getByText('Free bays:')).toBeInTheDocument();
        expect(screen.getByText('25')).toBeInTheDocument();
        expect(screen.getByText('Occupied bays:')).toBeInTheDocument();
        expect(screen.getByText('75')).toBeInTheDocument();
    });
});