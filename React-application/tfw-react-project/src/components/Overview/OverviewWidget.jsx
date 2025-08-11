import {useEffect, useState, useMemo, useContext, useRef} from "react";
import { StationsContext } from "../../contexts/StationsContext";
import * as echarts from "echarts";
import "./OverviewWidget.css";

export default function OverviewWidget() {
  const { stations, loading, error } = useContext(StationsContext);
  const [occupiedCount, setOccupiedCount] = useState(null);
  const chartRef = useRef(null);

  const totalSpaces = useMemo(
    () =>
      stations.reduce(
        (sum, station) =>
          sum + (typeof station.capacity === "number" ? station.capacity : 0),
        0,
      ),
    [stations],
  );

  useEffect(() => {
    let isMounted = true;

    const loadInitialCount = async () => {
      try {
        const res = await fetch("api/overview/current-count");
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();
        if (isMounted && typeof data.count === "number") {
          setOccupiedCount(data.count);
        }
      } catch (error) {
        console.error("Initial DB fetch failed", error);
      }
    };

    loadInitialCount();

    const es = new EventSource("/api/stream");

    es.onmessage = (e) => {
      try {
        const { delta } = JSON.parse(e.data);
        if (isMounted && typeof delta === "number") {
          setOccupiedCount((prev) => (prev !== null ? prev + delta : delta));
          console.log("Delta received: ", delta);
        }
      } catch (err) {
        console.error("Invalid SSE JSON or missing delta:", err);
      }
    };

    es.onerror = (err) => {
      console.error("SSE connection error:", err);
      es.close();
    };

    return () => {
      isMounted = false;
      es.close();
      console.log("SSE connection closed.");
    };
  }, []);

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
          radius: ["45%", "65%"],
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
            length: 15,  // longer lines
            length2: 15,
          },
          data: [
            { value: occupiedCount, name: "Occupied" },
            { value: availableSpaces, name: "Available" },
          ],
          color: ["#ff9800", "#4caf50"],
        },
      ],
    });

    return () => {
      chart.dispose();
    };
  }, [occupiedCount, availableSpaces, totalSpaces]);

  if (loading) return <div>Loading dashboard…</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
      <div className="overview-widget">
        <div
            className="chart-container"
            ref={chartRef}
        />
      </div>
  );
}
