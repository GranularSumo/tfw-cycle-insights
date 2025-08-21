import { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";
import { ENDPOINTS } from "../../api";
import "./MaxBicycleCountChart.css";

export default function MaxBicycleCountChart({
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
      ? `${ENDPOINTS.MAX_COUNTS(stationId)}?${params}`
      : ENDPOINTS.MAX_COUNTS(stationId);
    setLoading(true);
    setError(null);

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

  if (loading) return <div>Loading max counts chart...</div>;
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
    return `${granularityText} Maximum Bicycle Counts`;
  };

  const getXAxisName = () => {
    return granularity === "daily" ? "Date" : "Time";
  };

  const handleChartClick = (params) => {
    if (granularity === "daily" && onDateClick && params.name) {
      onDateClick(params.name, "max");
    }
  };

  const option = {
    title: { text: getChartTitle(), left: "center" },
    tooltip: {
      trigger: "axis",
      formatter: function (params) {
        const timeLabel = params[0].name;
        const maxCount = params[0].value;
        const clickHint = granularity === "daily" ? "<br/><em>Click to view hourly data</em>" : "";
        return `${timeLabel}<br/>Max Count: ${maxCount}${clickHint}`;
      },
    },
    xAxis: {
      type: "category",
      data: labels,
      name: getXAxisName(),
      axisLabel: { rotate: 45 },
    },
    yAxis: { type: "value", name: "Maximum Count" },
    series: [
      {
        name: "Max Count",
        type: "line",
        data: seriesData,
        lineStyle: { color: "#e74c3c" },
        itemStyle: { color: "#e74c3c" },
        symbol: "circle",
        symbolSize: granularity === "daily" ? 8 : 6,
        cursor: granularity === "daily" ? "pointer" : "default",
      },
    ],
    // grid: {
    //   left: "3%",
    //   right: "4%",
    //   bottom: "20%",
    //   containLabel: true,
    // },
  };

  return (
    <div className="max-bicycle-count-chart">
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
