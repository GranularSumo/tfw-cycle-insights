import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import MetricsFilter from '../components/Filters/MetricsFilter/metricsFilter.jsx';

describe('MetricsFilter component', () => {
    let onChange;
    const initialValue = {cameras: true, sensors: false};

    beforeEach(() => {
        onChange = vi.fn();
    });

    it('renders two checkboxes with labels and initial checked state', () => {
        render(<MetricsFilter value={initialValue} onChange={onChange}/>);

        const camerasCheckbox = screen.getByLabelText('Cameras');
        const sensorsCheckbox = screen.getByLabelText('Sensors');

        // Checks 'initialValue' values are correct for camera and sensor
        expect(camerasCheckbox).toBeInTheDocument();
        expect(camerasCheckbox).toBeChecked();

        expect(sensorsCheckbox).toBeInTheDocument();
        expect(sensorsCheckbox).not.toBeChecked();
    });

    it('toggles cameras checkbox and calls onChange to trigger once', async () => {
        render(<MetricsFilter value={initialValue} onChange={onChange}/>);

        const camerasCheckbox = screen.getByLabelText('Cameras');
        await userEvent.click(camerasCheckbox);

        expect(onChange).toHaveBeenCalledTimes(1);
        // Should invert cameras to false, keep sensors false
        expect(onChange).toHaveBeenCalledWith({cameras: false, sensors: false});
    });

    it('toggles sensors checkbox and calls onChange to trigger once', async () => {
        render(<MetricsFilter value={initialValue} onChange={onChange}/>);

        const sensorsCheckbox = screen.getByLabelText('Sensors');
        await userEvent.click(sensorsCheckbox);

        expect(onChange).toHaveBeenCalledTimes(1);
        // Should invert cameras to false, keep sensors false
        expect(onChange).toHaveBeenCalledWith({cameras: true, sensors: true});
    });
});