import {useEffect, useState} from 'react';
import ReactECharts from 'echarts-for-react';

export default function OverflowFrequencyChart({stationId, start, end}) {
    const [dataset, setDataset] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!stationId) return;
        const qs = new URLSearchParams({start, end}).toString();
        const url = `/api/stations/${stationId}/overflow-frequency?${qs}`;

        setLoading(true);
        setError(null);
        fetch(url)
            .then(r => {
                if (!r.ok) throw new Error(r.statusText);
                return r.json();
            })
            .then(json => {
                setDataset(json);
                setLoading(false);
            })
            .catch(e => {
                setError(e.message);
                setLoading(false);
            });
    }, [stationId, start, end]);

    if (loading) return <p>Loading chart…</p>;
    if (error) return <p className="error">{error}</p>;

    const dates = Object.keys(dataset).sort();
    const counts = dates.map(d => dataset[d]);

    // ECharts config
    const option = {
        title: {text: 'Overflow frequency', left: 'center'},
        tooltip: {trigger: 'axis'},
        xAxis: {
            type: 'category',
            data: dates,
            name: 'Date',
            axisLabel: {rotate: 35}, // tilt a bit for readability
        },
        yAxis: {type: 'value', name: 'Times over 100 %'},
        series: [{
            name: 'Overflows',
            type: 'bar',
            data: counts,
            itemStyle: {color: '#e51313'}
        }],
        grid: {top: 60, bottom: 80, left: 60, right: 20}
    };

    return (
        <ReactECharts
            option={option}
            style={{width: '100%', height: 300}}
            autoResize // ensures to re-draw when dates change
        />
    );
}