import {describe, it, expect, vi, afterEach} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HistoricalUsageChartToggle from '../components/HistoricalChartView/HistoricalUsageChartToggle.jsx';

vi.mock('react-router', () => ({
    useParams: () => ({id: '42'}),
}));

// DatePicker _ a simple <input type="date">
vi.mock('react-datepicker', () => ({
    __esModule: true,
    default: ({selected, onChange, ...rest}) => (
        <input
            {...rest}
            data-testid="datepicker"
            type="date"
            value={selected ? selected.toISOString().slice(0, 10) : ''}
            onChange={e => onChange(new Date(e.target.value))}
        />
    ),
}));

// echarts _ lightweight stub
vi.mock('echarts-for-react', () => ({
    __esModule: true,
    default: () => <div data-testid="echart"/>,
}));

// helper _ mock fetch once, resolve with json */
const mockFetch = (json = {}) =>
    vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => json,
    });

describe('<HistoricalUsageChartToggle>', () => {
    const user = userEvent.setup();

    afterEach(() => {
        vi.restoreAllMocks();// reset spies/mocks
        vi.clearAllTimers();// tidy fake timers
    });

    it('toggles the panel on button click', async () => {
        mockFetch({}); // any response is fine
        render(<HistoricalUsageChartToggle/>);

        // initially hidden
        expect(screen.queryByText(/From:/)).not.toBeInTheDocument();

        // click and show
        await user.click(screen.getByRole('button', {name: /show/i}));
        expect(screen.getByText(/From:/)).toBeInTheDocument();

        // click again and then hide
        await user.click(screen.getByRole('button', {name: /hide/i}));
        expect(screen.queryByText(/From:/)).not.toBeInTheDocument();
    });

    it('renders the AVG chart after Apply', async () => {
        mockFetch({foo: 1}); // chart component only cares that it resolves
        render(<HistoricalUsageChartToggle/>);

        await user.click(screen.getByRole('button', {name: /show/i}));

        const pickers = screen.getAllByTestId('datepicker');
        await user.type(pickers[0], '2025-07-01');
        await user.type(pickers[1], '2025-07-05');

        await user.click(screen.getByRole('button', {name: /apply/i}));

        // an <echart> stub should appear
        expect(screen.getByTestId('echart')).toBeInTheDocument();
    });

    it('switches to Overflow chart when radio selected', async () => {
        mockFetch({foo: 1});
        render(<HistoricalUsageChartToggle/>);

        await user.click(screen.getByRole('button', {name: /show/i}));

        // set both dates
        const [from, to] = screen.getAllByTestId('datepicker');
        await user.type(from, '2025-07-10');
        await user.type(to, '2025-07-12');

        // change radio → “Overflows”
        const overflowRadio = screen.getByRole('radio', {name: /overflows/i});
        await user.click(overflowRadio);

        await user.click(screen.getByRole('button', {name: /apply/i}));

        // still the same stub, just verifying it renders without throwing
        expect(screen.getByTestId('echart')).toBeInTheDocument();
    });
});