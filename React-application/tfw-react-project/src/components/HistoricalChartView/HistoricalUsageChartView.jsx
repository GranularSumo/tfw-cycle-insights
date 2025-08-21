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
    grid: {
      left: "3%",
      right: "4%",
      bottom: labels.length > 7 ? "80px" : "60px", // More space when there are many data points
      containLabel: true,
    },
    dataZoom: labels.length > 7 ? [
      {
        type: 'slider',
        start: 0,
        end: 100,
        xAxisIndex: 0,
        filterMode: 'filter',
        height: 20,
        bottom: 10,
        backgroundColor: '#f8f9fa',
        selectedDataBackground: {
          lineStyle: { color: '#007bff' },
          areaStyle: { color: '#007bff', opacity: 0.2 }
        }
      },
      {
        type: 'inside',
        xAxisIndex: 0,
        filterMode: 'filter',
        zoomOnMouseWheel: true,
        moveOnMouseMove: true,
        moveOnMouseWheel: false
      }
    ] : undefined,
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
      barMaxWidth: labels.length > 20 ? 40 : 60, // Narrower bars for many data points
      cursor: granularity === "daily" ? "pointer" : "default",
      emphasis: {
        focus: 'series',
        itemStyle: {
          shadowBlur: 10,
          shadowColor: 'rgba(0, 123, 255, 0.5)',
          borderColor: '#007bff',
          borderWidth: 2
        }
      },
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
