import {useEffect, useMemo, useContext, useRef} from "react";
import { StationsContext } from "../../contexts/StationsContext";
import * as echarts from "echarts";
import "./OverviewWidget.css";
import { useOverviewStream } from "../../hooks/useOverviewStream.jsx";

export default function OverviewWidget() {
  const { stations, loading, error : stationsError} = useContext(StationsContext);
  const chartRef = useRef(null);
  const { occupiedCount , error } = useOverviewStream();

  const totalSpaces = useMemo(
    () =>
      stations.reduce(
        (sum, station) =>
          sum + (typeof station.capacity === "number" ? station.capacity : 0),
        0,
      ),
    [stations],
  );

  const availableSpaces =
      occupiedCount !== null ? totalSpaces - occupiedCount : null;

  const usageRate =
    occupiedCount !== null && totalSpaces > 0
      ? ((occupiedCount / totalSpaces) * 100).toFixed(2)
      : null;
  console.log(usageRate);

  useEffect(() => {
    if (
        occupiedCount === null ||
        availableSpaces === null ||
        !chartRef.current
    )
      return;

    const chart = echarts.init(chartRef.current);

    chart.setOption({
      tooltip: {
        trigger: "item",
        formatter: "{b}: {d}%",
      },
      title: {
        text: "Overview",
        left: "center",
      },
      graphic: {
        elements: [
          {
            type: "text",
            left: "center",
            top: "center",
            style: {
              text: `Total spaces\n${totalSpaces}`,
              fontSize: 20,
              fontWeight: "bold",
              lineHeight: 28,
              textAlign: "center",
            },
          },
        ],
      },
      series: [
        {
          name: "Spaces",
          type: "pie",
          center: ["50%", "50%"],
          radius: ["45%", "67%"],
          avoidLabelOverlap: false,
          label: {
            show: true,
            position: "outside",
            formatter: "{b}\n {c}",
            fontSize: 14,
            fontWeight: "bold",
          },
          labelLine: {
            show: true,
            length: 15,
            length2: 15,
          },
          data: [
            { value: occupiedCount, name: "Occupied" },
            { value: availableSpaces, name: "Available" },
          ],
          color: ["#ff0000", "#4caf50"],
        },
      ],
    });

    return () => {
      chart.dispose();
    };
  }, [occupiedCount, availableSpaces, totalSpaces]);

  if (loading) return <div>Loading dashboard…</div>;
  if (error || stationsError) return <div className="error">Error: {error || stationsError}</div>;

  return (
      <div className="overview-widget">
        <div
            className="chart-container"
            ref={chartRef}
        />
      </div>
  );
}
