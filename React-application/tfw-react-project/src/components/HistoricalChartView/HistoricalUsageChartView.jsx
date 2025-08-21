import { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";
import { ENDPOINTS } from "../../api";
import "./HistoricalUsageChartView.css";

export default function HistoricalUsageChartView({
  stationId,
  startDate,
  endDate,
  granularity = "daily",
  onDateClick,
}) {
  const [rawData, setRawData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!stationId) return;
    const params = new URLSearchParams();
    if (startDate) params.append("start", startDate);
    if (endDate) params.append("end", endDate);
    if (granularity) params.append("granularity", granularity);
    const url = params.toString()
      ? `${ENDPOINTS.HISTORICAL_DATA(stationId)}?${params}`
      : ENDPOINTS.HISTORICAL_DATA(stationId);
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
  }, [stationId, startDate, endDate, granularity]);

  if (loading) return <div>Loading chart...</div>;
  if (error) return <div>Error: {error}</div>;

  const labels = Object.keys(rawData);
  const seriesData = Object.values(rawData);

  // This gets displayed when no data is available, instead of an empty graph.
  if (labels.length === 0) {
    return <div>No data available for the selected date range.</div>;
  }

  const getChartTitle = () => {
    const granularityText = {
      "hourly": "Hourly", 
      "daily": "Daily"
    }[granularity] || "Daily";
    return `${granularityText} Average Bicycle Counts`;
  };

  const getXAxisName = () => {
    return granularity === "daily" ? "Date" : "Time";
  };

  const handleChartClick = (params) => {
    if (granularity === "daily" && onDateClick && params.name) {
      onDateClick(params.name, "avg");
    }
  };

  const option = {
    title: { text: getChartTitle(), left: "center" },
    tooltip: { 
      trigger: "axis",
      formatter: granularity === "daily" 
        ? "{b}<br/>{a}: {c}<br/><em>Click to view hourly data</em>"
        : undefined
    },
    xAxis: {
      type: "category",
      data: labels,
      name: getXAxisName(),
      axisLabel: { rotate: granularity === "daily" ? 0 : 45 },
    },
    yAxis: { type: "value", name: "Average Count" },
    series: [{ 
      name: "Avg Count", 
      type: "bar", 
      data: seriesData, 
      barMaxWidth: 60,
      cursor: granularity === "daily" ? "pointer" : "default",
    }],
  };

  return (
    <div className="historical-view-chart">
      <ReactECharts 
        option={option} 
        style={{ width: "100%", height: "100%" }} 
        onEvents={{
          click: handleChartClick
        }}
      />
    </div>
  );
}
