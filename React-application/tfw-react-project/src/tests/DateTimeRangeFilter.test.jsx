import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from 'vitest';
import DateTimeRangeFilter from '../components/Filters/DateTimeRangeFilter/dateTimeRangeFilter.jsx';
import { subDays, startOfDay, endOfDay, startOfMonth, startOfYear, endOfToday } from 'date-fns';

// Set fake time for test
beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-07-15T12:00:00Z'));
});
// Set back to real timer after test are complete
afterAll(() => {
    vi.useRealTimers();
});

describe('DateTimeRangeFilter component', () => {
    let onChange;

    //resets onChange and ensures DataTimeRangeFilter is rendered
    beforeEach(() => {
        onChange = vi.fn();
        render(<DateTimeRangeFilter value={undefined} onChange={onChange}/>);
    });

    it('tests the default given values can be passed', () => {
        onChange.mockClear();
        const defaultStart = new Date(2025, 1, 1, 8, 30);
        const defaultEnd = new Date(2025, 1, 5, 17, 45);
        render(<DateTimeRangeFilter value={{ start: defaultStart, end: defaultEnd }} onChange={onChange} />);
        // should have been called once on mount
        expect(onChange).toHaveBeenCalledTimes(1);
        const { start, end } = onChange.mock.calls[0][0];
        expect(start).toEqual(defaultStart);
        expect(end).toEqual(defaultEnd);
    });

    it('calls onChange once on page load with default range', () => {
        // onChange was already passed as a spy in beforeEach
        expect(onChange).toHaveBeenCalledTimes(1);
        const { start, end } = onChange.mock.calls[0][0];
        const now = new Date();
        expect(start).toEqual(subDays(startOfDay(now), 7));
        expect(end).toEqual(endOfDay(now));
    });

    it('test that it updates range when user picks a custom start date', async () => {
        onChange.mockClear();
        // open the “From” side picker
        const fromInput = screen.getByLabelText(/^From:/);
        fireEvent.change(fromInput, { target: { value: '2025-07-01 08:00:00' } });
        fireEvent.blur(fromInput);  //Simulates clicking away/out

        expect(onChange).toHaveBeenCalledTimes(1);
        const { start, end } = onChange.mock.calls[0][0];
        expect(start.getFullYear()).toBe(2025);
        expect(start.getMonth()).toBe(6);
        expect(start.getDate()).toBe(1);
        // end should still be the default endOfDay
        const now = new Date();
        expect(end).toEqual(endOfDay(now));
    });


    it('updates range when "Last 7 days" is clicked', async () => {
        onChange.mockClear();
        fireEvent.click(screen.getByRole('button', {name: 'Last 7 days'}));
        expect(onChange).toHaveBeenCalledTimes(1);
        const {start, end} = onChange.mock.calls[0][0];
        const now = new Date();
        expect(start).toEqual(subDays(startOfDay(now), 7));
        expect(end).toEqual(endOfToday());
    });

    it('updates range when "This Month" is clicked', async () => {
        onChange.mockClear();
        fireEvent.click(screen.getByRole('button', {name: 'This Month'}));
        expect(onChange).toHaveBeenCalledTimes(1);
        const {start, end} = onChange.mock.calls[0][0];
        const now = new Date();
        expect(start).toEqual(startOfMonth(now));
        expect(end).toEqual(endOfToday());
    });

    it('updates range when "This Year" is clicked', async () => {
        onChange.mockClear();
        fireEvent.click(screen.getByRole('button', {name: 'This Year'}));
        expect(onChange).toHaveBeenCalledTimes(1);
        const {start, end} = onChange.mock.calls[0][0];
        const now = new Date();
        expect(start).toEqual(startOfYear(now));
        expect(end).toEqual(endOfToday());
    });
});