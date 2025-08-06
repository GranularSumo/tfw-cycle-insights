import {describe, it, expect, vi, beforeEach} from 'vitest';
import {render, screen, waitFor} from '@testing-library/react';
import HistoricalUsageChartView from '../components/HistoricalChartView/HistoricalUsageChartView.jsx';

// light-weight stub for the heavy ECharts component
vi.mock('echarts-for-react', () => ({
    default: ({option}) => (
        <pre data-testid="echarts-stub">
      {JSON.stringify(option)}
    </pre>
    ),
}));

// helper to stub one fetch call
function mockFetchOnce(
    body,
    ok = true,
    status = 200,
    statusText = 'OK',        // <── NEW param
) {
    global.fetch = vi.fn(() =>
        ok
            ? Promise.resolve({
                ok,
                status,
                json: () => Promise.resolve(body),
            })
            : Promise.resolve({
                ok,
                status,
                statusText,      // <── now configurable
            }),
    );
}

describe('HistoricalUsageChartView', () => {
    const stationId = 7;
    const start = '2025-07-01';
    const end = '2025-07-03';

    beforeEach(() => {
        vi.restoreAllMocks(); // reset fetch & all stubs between tests
    });

    it('shows a loading message first, then renders the chart', async () => {
        mockFetchOnce(
            {
                '2025-07-01': 4,
                '2025-07-02': 6,
                '2025-07-03': 10,
            },
            true,
            200,
        );

        render(
            <HistoricalUsageChartView
                stationId={stationId}
                startDate={start}
                endDate={end}
            />,
        );

        // 1. loading state visible immediately
        expect(screen.getByText(/loading chart/i)).toBeInTheDocument();

        // 2. wait until the stub chart appears
        await screen.findByTestId('echarts-stub');

        // 3. basic sanity check on the option fed to ECharts
        const opts = JSON.parse(screen.getByTestId('echarts-stub').textContent);
        expect(opts.xAxis.data).toEqual([
            '2025-07-01',
            '2025-07-02',
            '2025-07-03',
        ]);
        expect(opts.series[0].data).toEqual([4, 6, 10]);
    });

    it('displays an error when the server responds with failure', async () => {
        //  just change the *statusText* to what the component prints out
        mockFetchOnce({}, false, 500, 'Internal Server Error');

        render(
            <HistoricalUsageChartView
                stationId={stationId}
                startDate={start}
                endDate={end}
            />,
        );

        await waitFor(() =>
            expect(
                screen.getByText(/error:/i),
            ).toHaveTextContent('Error: Internal Server Error'),
        );
    });

    it('does nothing when stationId is falsy', () => {
        render(<HistoricalUsageChartView stationId={0}/>);
        // Without a valid id the hook returns early – only the loading text remains
        expect(screen.getByText(/loading chart/i)).toBeInTheDocument();
        expect(screen.queryByTestId('echarts-stub')).not.toBeInTheDocument();
    });
});