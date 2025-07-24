import './CircularGauge.css';

export default function CircularGauge({usage, size = 130}) {
    const pct = Math.min(usage, 1); // clamp at 100 %
    const stroke = 10; // ring thickness
    const radius = (size - stroke) / 2; // radius
    const circumference = 2 * Math.PI * radius; // full circumference
    const dashOffset = (1 - pct) * circumference; // how much we hide

    const colour = usage < 0.75 ? '#26a7ff'
        : usage < 1 ? '#fa9505'
            : '#df1414';

    const common = {
        r: radius,
        cx: size / 2,
        cy: size / 2,
        strokeWidth: stroke,
        fill: 'none',
        transform: `rotate(-90 ${size / 2} ${size / 2})`,
    };

    return (
        <div className="gauge" style={{width: size, height: size}}>
            <svg width={size} height={size}>
                <circle {...common} stroke="#e6e6e6"/>

                <circle
                    {...common}
                    stroke={colour}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    style={{transition: 'stroke-dashoffset .5s linear'}}
                />
            </svg>
            <span className="text">
        {Math.round(usage * 100)}%
                {usage > 1 && ' ⚠️'}
      </span>
        </div>
    );
}