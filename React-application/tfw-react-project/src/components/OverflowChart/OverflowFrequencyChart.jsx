import { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";
import { ENDPOINTS } from "../../api.js";

export default function OverflowFrequencyChart({ stationId, start, end, granularity = "daily", onDateClick }) {
  const [dataset, setDataset] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!stationId) return;
    const params = new URLSearchParams({ start, end });
    if (granularity) params.append("granularity", granularity);
    const url = `${ENDPOINTS.OVERFLOW_FREQUENCY(stationId)}?${params.toString()}`;

    setLoading(true);
    setError(null);
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(r.statusText);
        return r.json();
      })
      .then((json) => {
        setDataset(json);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [stationId, start, end, granularity]);

  if (loading) return <p>Loading chart…</p>;
  if (error) return <p className="error">{error}</p>;

  const dates = Object.keys(dataset).sort();
  const counts = dates.map((d) => dataset[d]);

  // This gets displayed when no data is available, instead of an empty graph.
  if (dates.length === 0) {
    return <div>No data available for the selected date range.</div>;
  }

  const getChartTitle = () => {
    const granularityText = {
      "hourly": "Hourly", 
      "daily": "Daily"
    }[granularity] || "Daily";
    return `${granularityText} Overflow Frequency`;
  };

  const getXAxisName = () => {
    return granularity === "daily" ? "Date" : "Time";
  };

  const handleChartClick = (params) => {
    if (granularity === "daily" && onDateClick && params.name) {
      onDateClick(params.name, "overflow");
    }
  };

  // ECharts config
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
      bottom: dates.length > 7 ? "80px" : "60px", // More space when there are many data points
      containLabel: true,
    },
    dataZoom: dates.length > 7 ? [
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
          lineStyle: { color: '#e51313' },
          areaStyle: { color: '#e51313', opacity: 0.2 }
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
      data: dates,
      name: getXAxisName(),
      axisLabel: { rotate: 35 }, // tilt a bit for readability
    },
    yAxis: {type: "value", name: "Times over 100 %",
      axisLabel: {
        formatter: function(value) {
          return Math.floor(value); // Show only integers
        }
      },
      minInterval: 1 // Ensure tick intervals are at least 1
    },
    series: [
      {
        name: "Overflows",
        type: "bar",
        data: counts,
        lineStyle: { color: "#e51313", width: 3 },
        itemStyle: { color: "#e51313" },
        barMaxWidth: dates.length > 20 ? 40 : 60, // Narrower bars for many data points
        cursor: granularity === "daily" ? "pointer" : "default",
        emphasis: {
          focus: 'series',
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(229, 19, 19, 0.5)',
            borderColor: '#e51313',
            borderWidth: 2,
            color: '#ff4757' // Slightly brighter red on hover
          }
        },
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ width: "100%", height: 300 }}
      autoResize // ensures to re-draw when dates change
      onEvents={{
        click: handleChartClick
      }}
    />
  );
}
