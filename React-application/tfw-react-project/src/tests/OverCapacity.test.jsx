import { render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import StationsOverCapacityDonut from "../components/OverCapacityChart/OverCapacity.jsx";
import { StationsContext } from "../contexts/StationsContext.js";

vi.mock("echarts-for-react", () => ({
    default: ({ option }) => (
        <div data-testid="chart">
            Chart: {option.series[0].label.formatter}
        </div>
    ),
}));

describe("StationsOverCapacityDonut", () => {
    let mockFetch;
    let mockEventSource;

    beforeEach(() => {
        mockFetch = vi.fn();
        global.fetch = mockFetch;

        mockEventSource = {
            close: vi.fn(),
            onmessage: null,
        };
        global.EventSource = vi.fn(() => mockEventSource);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    function renderWithStations(stations) {
        return render(
            <StationsContext.Provider value={{ stations }}>
                <StationsOverCapacityDonut />
            </StationsContext.Provider>
        );
    }

    it("fetches initial over-capacity counts and renders chart", async () => {
        const stations = [
            { id: 1, capacity: 5 },
            { id: 2, capacity: 10 },
        ];

        mockFetch
            .mockResolvedValueOnce({
                json: () => Promise.resolve({ currentCount: 6 }),
            })
            .mockResolvedValueOnce({
                json: () => Promise.resolve({ currentCount: 8 }),
            });

        renderWithStations(stations);

        await waitFor(() => {
            expect(screen.getByTestId("chart")).toHaveTextContent("1 / 2");
        });
    });

    it("handles SSE message and updates count", async () => {
        const stations = [
            { id: 1, capacity: 5, currentCount: 5 },
        ];

        mockFetch.mockResolvedValueOnce({
            json: () => Promise.resolve({ currentCount: 5 }),
        });

        renderWithStations(stations);

        mockFetch.mockResolvedValueOnce({
            json: () => Promise.resolve({ currentCount: 6 }), // now over capacity
        });

        await waitFor(() => {
            expect(mockEventSource.onmessage).toBeDefined();
        });

        mockEventSource.onmessage({
            data: JSON.stringify({ delta: 1, stationId: 1 }),
        });

        await waitFor(() => {
            expect(screen.getByTestId("chart")).toHaveTextContent("1 / 1");
        });
    });

    it("handles invalid SSE JSON gracefully", async () => {
        const stations = [{ id: 1, capacity: 5 }];

        mockFetch.mockResolvedValueOnce({
            json: () => Promise.resolve({ currentCount: 6 }),
        });

        const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

        renderWithStations(stations);

        await waitFor(() => {
            expect(mockEventSource.onmessage).toBeDefined();
        });

        mockEventSource.onmessage({ data: "invalid-json" });

        expect(consoleSpy).toHaveBeenCalledWith(
            expect.stringContaining("Invalid SSE JSON")
        );

        consoleSpy.mockRestore();
    });
});
