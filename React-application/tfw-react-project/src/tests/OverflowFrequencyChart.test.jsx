import {describe, it, expect, vi, afterEach} from 'vitest';
import {render, screen, waitFor} from '@testing-library/react';
import OverflowFrequencyChart
    from '../components/OverflowChart/OverflowFrequencyChart.jsx';

// stub the heavy chart component */
vi.mock('echarts-for-react', () => ({
    __esModule: true,
    default: ({'data-testid': id = 'echart'}) => <div data-testid={id}/>
}));

// helper
const mockFetch = (payload, ok = true) =>
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
        ok,
        json: async () => payload,
        statusText: ok ? 'OK' : 'Err'      // 👈 “Err” here
    });

afterEach(() => vi.restoreAllMocks());

describe('<OverflowFrequencyChart>', () => {

    it('renders chart after loading', async () => {
        mockFetch({'2025-07-01': 2});
        render(<OverflowFrequencyChart stationId={1}
                                       start="2025-07-01"
                                       end="2025-07-02"/>);

        expect(screen.getByText(/loading/i)).toBeInTheDocument();
        expect(await screen.findByTestId('echart')).toBeInTheDocument();
        await waitFor(() =>
            expect(screen.queryByText(/loading/i)).not.toBeInTheDocument());
    });

    it('shows error paragraph on fetch failure', async () => {
        mockFetch({}, /* ok = */ false);

        render(<OverflowFrequencyChart stationId={1}
                                       start="2025-07-01"
                                       end="2025-07-02"/>);

        // now search for the exact status text “Err”
        const err = await screen.findByText(/err/i);
        expect(err).toHaveClass('error');
    });

    it('skips fetch when stationId is falsy', () => {
        const spy = vi.spyOn(global, 'fetch');
        render(<OverflowFrequencyChart stationId={0}/>);
        expect(spy).not.toHaveBeenCalled();
    });
});