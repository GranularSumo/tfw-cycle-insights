import { render, screen, waitFor, act, cleanup } from "@testing-library/react";
import { vi } from "vitest";
import OverviewWidget from "../components/Overview/OverviewWidget.jsx";
import { StationsContext } from "../contexts/StationsContext";

vi.mock("echarts", () => ({
    init: vi.fn(() => ({
        setOption: vi.fn(),
        dispose: vi.fn(),
    })),
}));

class MockEventSource {
    constructor(url) {
        this.url = url;
        this.onmessage = null;
        this.onerror = null;
        MockEventSource.instances.push(this);
    }
    close = vi.fn();
}
MockEventSource.instances = [];
vi.stubGlobal("EventSource", MockEventSource);

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

const renderWithStations = (value) => {
    return render(
        <StationsContext.Provider value={value}>
            <OverviewWidget />
        </StationsContext.Provider>
    );
};

describe("OverviewWidget", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        MockEventSource.instances.length = 0;
    });

    afterEach(() => {
        cleanup();
    });

    it("renders loading state", () => {
        renderWithStations({ stations: [], loading: true, error: null });
        expect(screen.getByText(/Loading dashboard/i)).toBeInTheDocument();
    });

    it("renders error state", () => {
        renderWithStations({ stations: [], loading: false, error: "Some error" });
        expect(screen.getByText(/Error: Some error/i)).toBeInTheDocument();
    });

    it("fetches initial count and updates occupiedCount", async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ count: 5 }),
        });

        renderWithStations({
            stations: [{ capacity: 10 }, { capacity: 5 }],
            loading: false,
            error: null,
        });

        await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledWith("api/overview/current-count");
        });
    });

    it("handles fetch error gracefully", async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            statusText: "Bad Request",
        });

        const consoleErrorSpy = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        renderWithStations({
            stations: [{ capacity: 10 }],
            loading: false,
            error: null,
        });

        await waitFor(() => {
            expect(consoleErrorSpy).toHaveBeenCalled();
        });

        consoleErrorSpy.mockRestore();
    });

    it("handles SSE message with delta", async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ count: 5 }),
        });

        renderWithStations({
            stations: [{ capacity: 10 }],
            loading: false,
            error: null,
        });

        await waitFor(() => {
            expect(MockEventSource.instances.length).toBe(1);
        });

        act(() => {
            MockEventSource.instances[0].onmessage({
                data: JSON.stringify({ delta: 2 }),
            });
        });
    });

    it("handles invalid SSE JSON", async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ count: 5 }),
        });

        const consoleErrorSpy = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        renderWithStations({
            stations: [{ capacity: 10 }],
            loading: false,
            error: null,
        });

        await waitFor(() => {
            expect(MockEventSource.instances.length).toBe(1);
        });

        act(() => {
            MockEventSource.instances[0].onmessage({ data: "INVALID_JSON" });
        });

        expect(consoleErrorSpy).toHaveBeenCalled();

        consoleErrorSpy.mockRestore();
    });

    it("handles SSE connection error", async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ count: 5 }),
        });

        const consoleErrorSpy = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        renderWithStations({
            stations: [{ capacity: 10 }],
            loading: false,
            error: null,
        });

        await waitFor(() => {
            expect(MockEventSource.instances.length).toBe(1);
        });

        act(() => {
            MockEventSource.instances[0].onerror("test-error");
        });

        expect(consoleErrorSpy).toHaveBeenCalled();

        consoleErrorSpy.mockRestore();
    });

    it("cleans up EventSource on unmount", async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ count: 5 }),
        });

        const { unmount } = renderWithStations({
            stations: [{ capacity: 10 }],
            loading: false,
            error: null,
        });

        await waitFor(() => {
            expect(MockEventSource.instances.length).toBe(1);
        });

        unmount();
        expect(MockEventSource.instances[0].close).toHaveBeenCalled();
    });
});
