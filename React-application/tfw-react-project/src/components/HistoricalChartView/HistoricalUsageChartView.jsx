import { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";
import "./HistoricalUsageChartView.css";

export default function HistoricalUsageChartView({
  stationId,
  startDate,
  endDate,
}) {
  const [rawData, setRawData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!stationId) return;
    const params = new URLSearchParams();
    if (startDate) params.append("start", startDate);
    if (endDate) params.append("end", endDate);
    const url = params.toString()
      ? `/api/stations/${stationId}/historical-data?${params}`
      : `/api/stations/${stationId}/historical-data`;
    setLoading(true);
    setError(null);
    // fetch(`/api/stations/${stationId}/historical-data`)
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(res.statusText);
        return res.json();
      })
      .then((json) => {
        setRawData(json);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [stationId, startDate, endDate]);

  if (loading) return <div>Loading chart...</div>;
  if (error) return <div>Error: {error}</div>;

  const labels = Object.keys(rawData);
  const seriesData = Object.values(rawData);

  // This gets displayed when no data is available, instead of an empty graph.
  if (labels.length === 0) {
    return <div>No data available for the selected date range.</div>;
  }

  const option = {
    title: { text: "Average Bicycle Counts", left: "center" },
    tooltip: { trigger: "axis" },
    xAxis: {
      type: "category",
      data: labels,
      name: "Date",
      axisLabel: { rotate: 0 },
    },
    yAxis: { type: "value", name: "Average Count" },
    series: [{ name: "Avg Count", type: "bar", data: seriesData, barMaxWidth: 60,}],
  };

  return (
    <div className="historical-view-chart">
      <ReactECharts option={option} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
