import { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";
import { ENDPOINTS } from "../../api.js";

export default function OverflowFrequencyChart({ stationId, start, end }) {
  const [dataset, setDataset] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!stationId) return;
    const qs = new URLSearchParams({ start, end }).toString();
    const url = `${ENDPOINTS.OVERFLOW_FREQUENCY(stationId)}?${qs}`;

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
  }, [stationId, start, end]);

  if (loading) return <p>Loading chart…</p>;
  if (error) return <p className="error">{error}</p>;

  const dates = Object.keys(dataset).sort();
  const counts = dates.map((d) => dataset[d]);

  // This gets displayed when no data is available, instead of an empty graph.
  if (dates.length === 0) {
    return <div>No data available for the selected date range.</div>;
  }

  // ECharts config
  const option = {
    title: { text: "Overflow frequency", left: "center" },
    tooltip: { trigger: "axis" },
    xAxis: {
      type: "category",
      data: dates,
      name: "Date",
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
        barMaxWidth: 60, // Limits maximum bar width for better appearance
      },
    ],
    // grid: { top: 60, bottom: 80, left: 60, right: 20 },
  };

  return (
    <ReactECharts
      option={option}
      style={{ width: "100%", height: 300 }}
      autoResize // ensures to re-draw when dates change
    />
  );
}
