import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import StationFilter from '../components/Filters/stationFilter/stationFilter.jsx';
import { StationsContext } from '../contexts/StationsContext.js';

// Shared test data
const stations = [
    { id: 1, name: 'Steve' },
    { id: 2, name: 'Human1' },
    { id: 3, name: 'Alex' }
];

/**
 * Helper to render the StationFilter with context.
 * @param {{selectedIds: number[], onChange: fn, onClose: fn}} props
 */
function renderStationFilter({ selectedIds, onChange, onClose }) {
    return render(
        <StationsContext.Provider value={{ stations, loading: false, error: null }}>
            <StationFilter
                stations={stations}
                selectedIds={selectedIds}
                onChange={onChange}
                onClose={onClose}
            />
        </StationsContext.Provider>
    );
}

describe('StationFilter Component', () => {
    let onChange;
    let onClose;

    beforeEach(() => {
        onChange = vi.fn();
        onClose = vi.fn();
    });

    it('loads all stations as checkboxes', () => {
        renderStationFilter({ selectedIds: [], onChange, onClose });
        stations.forEach(({ name }) => {
            expect(screen.getByLabelText(name)).toBeInTheDocument();
        });
    });

    it('selects all stations when Select All clicked', async () => {
        renderStationFilter({ selectedIds: [], onChange, onClose });
        await userEvent.click(screen.getByText('Select All'));
        stations.forEach(({ name }) => {
            expect(screen.getByLabelText(name)).toBeChecked();
        });
    });

    it('clears all selections when Clear All clicked', async () => {
        renderStationFilter({ selectedIds: [1,2,3], onChange, onClose });
        await userEvent.click(screen.getByText('Clear All'));
        stations.forEach(({ name }) => {
            expect(screen.getByLabelText(name)).not.toBeChecked();
        });
    });

    it('applies station selection and closes modal on Apply', async () => {
        renderStationFilter({ selectedIds: [2], onChange, onClose });
        await userEvent.click(screen.getByLabelText('Steve'));
        await userEvent.click(screen.getByLabelText('Alex'));
        await userEvent.click(screen.getByText('Apply'));
        expect(onChange).toHaveBeenCalledWith(expect.arrayContaining([1,2,3]));
        expect(onClose).toHaveBeenCalled();
    });

    it('sorts stations ascending and descending order', async () => {
        const twolistStations = [
            { id: 2, name: 'Human1' },
            { id: 1, name: 'Steve' }
        ];
        render(
            <StationsContext.Provider value={{ stations: twolistStations, loading: false, error: null }}>
                <StationFilter
                    stations={twolistStations}
                    selectedIds={[]}
                    onChange={onChange}
                    onClose={onClose}
                />
            </StationsContext.Provider>
        );

        // Ascending by name
        const labelAsc = [...document.querySelectorAll('.station-option')].map(el => el.textContent.trim());
        expect(labelAsc).toEqual(['Human1','Steve']);

        // Reverse sort
        await userEvent.click(screen.getByText('Sort Z–A'));
        const labelDesc = [...document.querySelectorAll('.station-option')].map(el => el.textContent.trim());
        expect(labelDesc).toEqual(['Steve','Human1']);
    });
});

