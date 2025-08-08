import {describe, it, expect} from 'vitest';
import {render} from '@testing-library/react';
import CircularGauge from '../components/StationGauge/CircularGauge.jsx';

function getFillCircle(container) {
    return container.querySelectorAll('circle')[1];
}

describe('<CircularGauge>', () => {

    it('renders rounded percentage text', () => {
        const {getByText} = render(<CircularGauge usage={0.428}/>);

        expect(getByText('43%')).toBeTruthy();
    });

    it('clamps fill at 100 % but shows warning icon', () => {
        const {container, getByText} = render(<CircularGauge usage={1.27}/>);

        // warning emoji shown
        expect(getByText(/⚠️/)).toBeTruthy();

        // stroke-dashoffset must be zero (fully filled)
        const fill = getFillCircle(container);
        expect(+fill.getAttribute('stroke-dashoffset')).toBeCloseTo(0);
    });

    it('picks the correct colour buckets', () => {
        const c1 = render(<CircularGauge usage={0.5}/>).container;
        expect(getFillCircle(c1)).toHaveAttribute('stroke', '#26a7ff'); // blue

        const c2 = render(<CircularGauge usage={0.9}/>).container;
        expect(getFillCircle(c2)).toHaveAttribute('stroke', '#fa9505'); // orange

        const c3 = render(<CircularGauge usage={1}/>).container;
        expect(getFillCircle(c3)).toHaveAttribute('stroke', '#df1414'); // red
    });

    it('computes dash-offset correctly (simple math check)', () => {
        const size = 130;                 // default
        const stroke = 10;
        const radius = (size - stroke) / 2;
        const circ = 2 * Math.PI * radius;

        const {container} = render(<CircularGauge usage={0.25} size={size}/>);
        const off = +getFillCircle(container).getAttribute('stroke-dashoffset');

        expect(off).toBeCloseTo((1 - 0.25) * circ, 4);
    });
});