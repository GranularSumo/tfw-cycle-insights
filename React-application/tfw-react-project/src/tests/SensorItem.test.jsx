import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SensorDisplay from '../components/SensorDisplay/SensorDisplay.jsx';
import { vi } from 'vitest';

console.log('fetch is:', fetch);
beforeEach(() => {
    vi.spyOn(global, 'fetch');
});

afterEach(() => {
    vi.resetAllMocks();
});

console.log('fetch is:', fetch);
console.log('fetch mock:', global.fetch);
test('renders loading initially', () => {
    render(
        <MemoryRouter initialEntries={['/stations/1']}>
            <Routes>
                <Route path="/stations/:id" element={<SensorDisplay />} />
            </Routes>
        </MemoryRouter>
    );
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
});

test('renders occupancy summary after fetch', async () => {
    const mockData = {
        parkingCapacityTotal: 100,
        parkingFreeSpace: 25,
        parkingOccupied: 75,
        parkingLastOccupancyDate: new Date().toISOString(),
        sensorStatuses: [],
    };

    global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
    });

    render(
        <MemoryRouter initialEntries={['/stations/1']}>
            <Routes>
                <Route path="/stations/:id" element={<SensorDisplay />} />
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