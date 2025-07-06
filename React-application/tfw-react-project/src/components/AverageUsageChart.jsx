import { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import './AverageUsageChart.css';

export default function AverageUsageChart({ stationId }) {
  const [rawData, setRawData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!stationId) return;

    setLoading(true);
    setError(null);
    fetch(`http://localhost:8080/api/stations/${stationId}/historical-data`)
      .then(res => {
        if (!res.ok) throw new Error(res.statusText);
        return res.json();
      })
      .then(json => {
        setRawData(json);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [stationId]);

  if (loading) return <div>Loading chart...</div>;
  if (error)   return <div>Error: {error}</div>;

  // MVP: labels and data straight from the object
  const labels = Object.keys(rawData);
  const seriesData = Object.values(rawData);

  const option = {
    title: { text: 'Monthly Average Bicycle Counts', left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: labels,
      name: 'Month',
      axisLabel: { rotate: 45 },
    },
    yAxis: { type: 'value', name: 'Average Count' },
    series: [{ name: 'Avg Count', type: 'bar', data: seriesData }],
  };

  return (
    <div className='historical-view-chart'>
      <ReactECharts option={option} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}