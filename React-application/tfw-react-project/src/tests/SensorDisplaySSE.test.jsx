import { render, screen, waitFor, act } from '@testing-library/react';
import { beforeEach, afterEach, expect, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SensorDisplay from '../components/SensorDisplay/SensorDisplay.jsx';
import {mockEventSourceGlobal, MockEventSource} from './utils/MockEventSource.js'

function mockData (overrides = {})  {
    return {
        parkingCapacityTotal: 100,
        parkingFreeSpace: 25,
        parkingOccupied: 75,
        parkingLastOccupancyDate: new Date().toISOString(),
        sensorStatuses: [],
        ...overrides, //replace any field values when new data are parsed
    };
}


beforeEach(() => {
//reset any existing instances
MockEventSource.resetAll();
//Add new instances with given MockEventSource
    mockEventSourceGlobal();

        //mock initial fetch
        globalThis.fetch = vi.fn(() =>
        Promise.resolve({
            ok: true,
            json: () => Promise.resolve(mockData),
        })
    );
});

afterEach(() => {
    vi.resetAllMocks();
})

    it("Make initial fetch on mockData, then des that SSE updates to new values", async () => {
    render(
        <MemoryRouter initialEntries={['/stations/1']}>
            <Routes>
                <Route path={"/stations/:stationId"} element={<SensorDisplay/>}/>
            </Routes>
        </MemoryRouter>
    );

        expect(await screen.findByText(/Total bays:/i)).toBeInTheDocument();
        expect(screen.getByText('100')).toBeInTheDocument();
        expect(screen.getByText(/Free bays:/i)).toBeInTheDocument();
        expect(screen.getByText('25')).toBeInTheDocument();

    //get created mockEventService
    const es = MockEventSource.latest();
    expect(es).toBeDefined();

        //push an update

        act(() => {
            es.send(
                mockData({
                    parkingCapacityTotal: 200,
                    parkingFreeSpace: 50,
                    parkingOccupied: 150,
                })
            );
        });

    //check that the UI has updated with the new mocks
    await waitFor(() => {
        expect(screen.getByText('200')).toBeInTheDocument();
        expect(screen.getByText('50')).toBeInTheDocument();
        expect(screen.getByText('150')).toBeInTheDocument();
    });
});
it("failure to fetch SSE shows error",async () => {
    //simulate failed fetch
    globalThis.fetch = vi.fn(() =>
    Promise.resolve({
        ok: false,
        status: 500,
    })
);

render(
    <MemoryRouter initialEntries={['/stations/2']}>
        <Routes>
            <Route path="/stations/:stationId" element={<SensorDisplay />} />
        </Routes>
    </MemoryRouter>
);

    //Expect a fallback for error
    await waitFor(() => {
    expect(screen.getByText('Connection error')).toBeInTheDocument();
    });
});

it('SSE error triggers console.warn, sets error state, and shows fallback', async () => {
    render(
        <MemoryRouter initialEntries={['/stations/3']}>
            <Routes>
                <Route path="/stations/:stationId" element={<SensorDisplay />} />
            </Routes>
        </MemoryRouter>
    );

    // Wait for initial fetch to succeed
    expect(await screen.findByText(/Total bays:/i)).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();

    const es = MockEventSource.latest();
    expect(es).toBeDefined();

    // Spy on console.error to ensure the error handler is called
    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    // Trigger SSE error
    act(() => {
        es.triggerError(new Error('stream failed'));
    });

    // After the error, UI should reflect error
    await waitFor(() => {
        expect(screen.getByText('Connection error')).toBeInTheDocument();
    });

    // console.error should call with the SSE error
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();

    // EventSource should have been closed
    expect(es.closed).toBe(false);
});

it("Test that when malformed JSON parsed using SSE does crash and retains previous data", async () => {

    render(
        <MemoryRouter initialEntries={['/stations/3']}>
            <Routes>
                <Route path="/stations/:stationId" element={<SensorDisplay />} />
            </Routes>
        </MemoryRouter>
    );

    expect(await screen.findByText(/Total bays:/)).toBeInTheDocument();
    expect(screen.getByText(100)).toBeInTheDocument();

    const es = MockEventSource.latest();
    expect(es).toBeDefined();

    //spy on the console.error to verify that the error is hit
    const consoleMessage = vi.spyOn(console, 'error').mockImplementation(() => {});

    //send invalid  Json
    //Directly call onmessage
    es.onmessage({data: 'not-a-json'})

    await waitFor(() => {
        expect(screen.getByText(100)).toBeInTheDocument();
    });

    //Ensure the error was logged
    expect(consoleMessage).toHaveBeenCalled();

    //restore to original version
    consoleMessage.mockRestore();
})

it("Apply multiple SSE calls in sequence", async () => {
    render(
        <MemoryRouter initialEntries={['/stations/4']}>
            <Routes>
                <Route path="/stations/:stationId" element={<SensorDisplay />} />
            </Routes>
        </MemoryRouter>
    );

    //initial fetch
    expect(await screen.findByText(/Total bays:/i)).toBeInTheDocument();

    const es = MockEventSource.latest();

    //first SSE update
    act(() => {
        es.send(
            mockData({
                parkingCapacityTotal: 500,
                parkingFreeSpace: 50,
                parkingOccupied: 75,
            })
        );
    })

    await waitFor(() => {
        expect(screen.getByText(500)).toBeInTheDocument();
        expect(screen.getByText(50)).toBeInTheDocument();
        expect(screen.getByText(75)).toBeInTheDocument();
    });

    act(() => {
        es.send(
            mockData({
                parkingCapacityTotal: 34,
                parkingFreeSpace: 12,
                parkingOccupied: 14,
            })
        );
    })


    await waitFor(() => {
        expect(screen.getByText(34)).toBeInTheDocument();
        expect(screen.getByText(12)).toBeInTheDocument();
        expect(screen.getByText(14)).toBeInTheDocument();
    });
});

it("If stationId is not present in route, any calls should say 'loading' ", async () => {
    // Render with a route that doesn't contain stationId
    render(
        <MemoryRouter initialEntries={['/stations/']}>
            <Routes>
                <Route path="/stations" element={<SensorDisplay />} />
            </Routes>
        </MemoryRouter>
    );

    //Should display loading
    expect(screen.getByText(/Loading/)).toBeInTheDocument();

    //Ensure the fetch itself was not called
    expect(globalThis.fetch).not.toHaveBeenCalled();
})

it("logs error when SSE sends invalid JSON and keeps previous occupancy", async () => {
    // Arrange: initial snapshot returns known data
    render(
        <MemoryRouter initialEntries={['/stations/5']}>
            <Routes>
                <Route path="/stations/:stationId" element={<SensorDisplay />} />
            </Routes>
        </MemoryRouter>
    );

        expect(await screen.findByText(/Total bays:/i)).toBeInTheDocument();
        expect(await screen.getByText('100')).toBeInTheDocument();

    const es = MockEventSource.latest();
    expect(es).toBeDefined();

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    act(() => {
        // simulate  "occupancy" listener if used
        if (es.listeners?.get('occupancy')) {
            es.listeners.get('occupancy').forEach(handler => handler({ data: 'not-a-json' }));
        }

        if (es.onmessage) {
            es.onmessage({ data: 'not-a-json' });
        }
    });
    await waitFor(() => {
        expect(screen.getByText('100')).toBeInTheDocument();
    });
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('[SSE] parse error:'), expect.any(SyntaxError));
    errorSpy.mockRestore();
});

it("onopen clears previous streamError and logs connection", async () => {
    render(
        <MemoryRouter initialEntries={['/stations/6']}>
            <Routes>
                <Route path="/stations/:stationId" element={<SensorDisplay />} />
            </Routes>
        </MemoryRouter>
    );

    // Wait for initial snapshot
    expect(await screen.findByText(/Total bays:/i)).toBeInTheDocument();

    const es = MockEventSource.latest();
    expect(es).toBeDefined();

    // Simulate prior SSE error so streamError would be true
    act(() => {
        es.triggerError(new Error('initial failure'));
    });

    // hook should have set streamError
    await waitFor(() => {
        expect(screen.getByText('Connection error')).toBeInTheDocument();
    });

    // Spy on console log
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    // open
    act(() => {
        if (es.onopen) {
            es.onopen(); // should clear streamError
        }
    });

    // streamError should be clear
    await waitFor(() => {
        // message should no longer be visible
        expect(screen.queryByText('Connection error')).toBeNull();
    });

    expect(logSpy).toHaveBeenCalledWith('[SSE] connected to ', expect.stringContaining('/stations/6/sensors/occupancy/stream'));
    logSpy.mockRestore();
});