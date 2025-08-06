import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {render, screen, waitFor} from '@testing-library/react';
import {MemoryRouter, Routes, Route} from 'react-router';
import StationLatestCountView from '../components/StationLatestCount/StationViewLatestCount.jsx';
import {StationsContext} from '../contexts/StationsContext';
import {act} from "react";

// helpers
function renderWithProviders(id, ctxValue) {
    return render(
        <MemoryRouter initialEntries={[`/stations/${id}`]}>
            <StationsContext.Provider value={ctxValue}>
                <Routes>
                    <Route path="/stations/:id" element={<StationLatestCountView/>}/>
                </Routes>
            </StationsContext.Provider>
        </MemoryRouter>
    );
}

const station = (id, name = 'testStation', capacity = 10) => ({id, name, capacity});

// stub complex SVG gauge
vi.mock('../components/StationGauge/CircularGauge.jsx', () => ({
    default: () => <div data-testid="gauge"/>,
}));

// Fake EventSource so we can fire synthetic messages
class FakeEventSource {
    static instances = []
    constructor(url) {
        this.url = url;
        this.onmessage = null;
        FakeEventSource.instances.push(this)
    }

    send(payload) {
        // mimics a MessageEvent
        this.onmessage?.({ data: JSON.stringify(payload) })
    }
    close() {}
}


global.EventSource = FakeEventSource;

// Mocking fetch
let fetchMock;
beforeEach(() => {
    // reset our fake’s instance list before each test
    FakeEventSource.instances = []
    global.EventSource = FakeEventSource

    fetchMock = vi.fn()
    global.fetch = fetchMock
})
afterEach(() => {
    vi.clearAllMocks();
});

// tests
describe('StationLatestCountView', () => {
    it('shows “Loading…” while the usage request is in flight', () => {
        // never resolves → stays loading
        fetchMock.mockImplementation(() => new Promise(() => {}));
        renderWithProviders(1, { stations: [station(1)], loading: false, error: null });
        expect(screen.getByText(/loading…/i)).toBeInTheDocument();
    });

    it('renders data once the call succeeds', async () => {
        fetchMock.mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                capacity: 15,
                currentCount: 8,
                usageRate: 8 / 15,
                overCapacity: false,
                lastUpdated: '2025-07-07T12:00:00',
            }),
        });

        renderWithProviders(5, {stations: [station(5, 'Central', 15)], loading: false, error: null});

        expect(await screen.findByRole('heading', {name: 'Central'})).toBeInTheDocument();
        expect(screen.getByTestId('gauge')).toBeInTheDocument();

        // <strong> is just the label – use the enclosing <p>
        const capacityLine = screen.getByText(/capacity/i).closest('p');
        const currentLine = screen.getByText(/current/i).closest('p');
        expect(capacityLine).toHaveTextContent('15');
        expect(currentLine).toHaveTextContent('8');
        expect(screen.getByText(/last updated:/i)).not.toHaveTextContent('–');
    });

    it('shows “Over capacity!” banner when flag is true', async () => {
        fetchMock.mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                capacity: 4,
                currentCount: 6,
                usageRate: 1.5,
                overCapacity: true,
                lastUpdated: '2025-07-07T12:00:00',
            }),
        });

        renderWithProviders(9, {stations: [station(9)], loading: false, error: null});
        expect(await screen.findByText(/over capacity!/i)).toBeInTheDocument();
    });

    it('keeps showing “Loading…” when the backend responds with HTTP error', async () => {
        fetchMock.mockResolvedValueOnce({ok: false, statusText: 'Boom'});
        renderWithProviders(2, {stations: [station(2)], loading: false, error: null});
        // component never leaves the loading branch
        expect(await screen.findByText(/loading…/i)).toBeInTheDocument();
    });

    it('handles “station not found” gracefully', async () => {
        fetchMock.mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                capacity: 1,
                currentCount: 1,
                usageRate: 1,
                overCapacity: false,
                lastUpdated: '2025-01-01T00:00:00',
            }),
        });

        renderWithProviders(42, {stations: [], loading: false, error: null});
        expect(await screen.findByText(/station not found/i)).toBeInTheDocument();
    });
    it('applies SSE updates to usage after initial load', async () => {
        // first call returns initial usage
        fetchMock.mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                capacity: 10,
                currentCount: 2,
                usageRate: 0.2,
                overCapacity: false,
                lastUpdated: '2025-07-07T12:00:00',
            }),
        });

        const root = renderWithProviders(7, { stations: [station(7, 'Hub', 10)], loading: false, error: null });

        // waits for the initial load
        expect(await screen.findByRole('heading', { name: 'Hub' })).toBeInTheDocument();

        // grab our FakeEventSource instance
        const es = root.container.ownerDocument.defaultView.EventSource.instances.pop();
        // send a +3 delta update
        act(() => {
            es.send({ delta: 3, timestamp: '2025-07-07T12:05:00', stationId: 7 });
        });

        // after SSE: currentCount = 5, so text should update
        await waitFor(() => {
            const curLine = screen.getByText(/current/i).closest('p');
            expect(curLine).toHaveTextContent('5');
        });
    });
});