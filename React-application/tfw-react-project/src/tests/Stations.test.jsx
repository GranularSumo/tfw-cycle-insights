import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Stations from '../pages/Stations/Stations.jsx';

vi.mock('../components/Breadcrumbs/Breadcrumbs.jsx', () => ({
    default: () => <div data-testid="breadcrumbs" />,
}));
vi.mock(
    '../components/StationLatestCount/StationViewLatestCount.jsx',
    () => ({
        default: () => <div data-testid="station-latest-count-view" />,
    }),
);
vi.mock(
    '../components/HistoricalChartView/HistoricalUsageChartToggle.jsx',
    () => ({
        default: () => <div data-testid="historical-usage-chart-toggle" />,
    }),
);

describe('Stations page', () => {

    it('renders Breadcrumbs, StationLatestCountView and HistoricalUsageChartToggle', () => {
        render(<Stations />);
        expect(screen.getByTestId('breadcrumbs')).toBeInTheDocument();
        expect(
            screen.getByTestId('station-latest-count-view'),
        ).toBeInTheDocument();
        expect(
            screen.getByTestId('historical-usage-chart-toggle'),
        ).toBeInTheDocument();
    });
});