import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {render, screen, waitFor} from '@testing-library/react';
import MaxBicycleCountChart from "../components/MaxBicycleCountChart/MaxBicycleCountChart.jsx";

vi.mock('echarts-for-react', () => ({
    __esModule: true,
    default: (props) => {
        // expose last props for assertions
        globalThis.__lastEchartsProps = props;
        return <div data-testid="echart"/>;
    },
}));

// helpers
const mockFetchOk = (json) =>
    vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => json,
    });

const mockFetchHttpError = (statusText = 'HTTP Error') =>
    vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: false,
        statusText,
    });

const mockFetchReject = (message = 'Network down') =>
    vi.spyOn(global, 'fetch').mockRejectedValue(new Error(message));

describe("MaxBicycleCountChart", () => {
    beforeEach(() => {
        // cleans any leaked last props between tests
        delete globalThis.__lastEchartsProps;
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("shows loading then renders chart on success", async () => {
        const data = {'2025-07-01': 5, '2025-07-02': 7};
        mockFetchOk(data);

        render(<MaxBicycleCountChart stationId={1}/>);

        // initial loading state
        expect(screen.getByText(/loading max counts chart/i)).toBeInTheDocument();

        // chart appears after fetch resolves
        expect(await screen.findByTestId('echart')).toBeInTheDocument();

        // basic shape of the option passed to echarts
        const opt = globalThis.__lastEchartsProps?.option;
        expect(opt?.title?.text).toMatch(/maximum bicycle counts/i);
        expect(opt?.series?.[0]?.type).toBe('line');
        expect(opt?.xAxis?.data).toEqual(Object.keys(data));
        expect(opt?.series?.[0]?.data).toEqual(Object.values(data));
    });

    it("builds URL without query params when dates are not provided", async () => {
        mockFetchOk({});
        render(<MaxBicycleCountChart stationId={42}/>);

        await screen.findByTestId('echart');

        expect(global.fetch).toHaveBeenCalledTimes(1);
        // first arg of fetch call is the URL
        const calledUrl = global.fetch.mock.calls[0][0];
        expect(calledUrl).toBe('/api/stations/42/max-counts');
    });

    it("builds URL with start/end params when provided", async () => {
        mockFetchOk({});
        render(
            <MaxBicycleCountChart
                stationId={7}
                startDate="2025-07-01"
                endDate="2025-07-31"
            />,
        );

        await screen.findByTestId('echart');

        const calledUrl = global.fetch.mock.calls[0][0];
        expect(calledUrl).toContain('/api/stations/7/max-counts?');
        expect(calledUrl).toContain('start=2025-07-01');
        expect(calledUrl).toContain('end=2025-07-31');
    });

    it("shows error message when HTTP response is not ok", async () => {
        mockFetchHttpError('Bad Gateway');

        render(<MaxBicycleCountChart stationId={3}/>);

        expect(await screen.findByText(/error:/i)).toHaveTextContent('Bad Gateway');
    });

    it("shows error message when fetch rejects", async () => {
        mockFetchReject('Network down');

        render(<MaxBicycleCountChart stationId={3}/>);

        expect(await screen.findByText(/error:/i)).toHaveTextContent('Network down');
    });

    it("does not fetch when stationId is false", async () => {
        const spy = vi.spyOn(global, 'fetch');
        render(<MaxBicycleCountChart stationId={0}/>);

        // stays in loading state (effect returns early)
        expect(screen.getByText(/loading max counts chart/i)).toBeInTheDocument();

        // ensure no request was made
        await waitFor(() => {
            expect(spy).not.toHaveBeenCalled();
        });
    });

    it("re-fetches when stationId changes", async () => {
        const spy = mockFetchOk({}); // first render

        const {rerender} = render(<MaxBicycleCountChart stationId={1}/>);
        await screen.findByTestId('echart');

        // changing props should trigger a second fetch
        spy.mockResolvedValueOnce({ok: true, json: async () => ({})});
        rerender(<MaxBicycleCountChart stationId={2}/>);
        await screen.findByTestId('echart');

        expect(spy).toHaveBeenCalledTimes(2);
        const firstUrl = spy.mock.calls[0][0];
        const secondUrl = spy.mock.calls[1][0];
        expect(firstUrl).toBe('/api/stations/1/max-counts');
        expect(secondUrl).toBe('/api/stations/2/max-counts');
    });
});