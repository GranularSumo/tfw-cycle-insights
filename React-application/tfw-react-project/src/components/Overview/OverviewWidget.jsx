import { useMemo, useContext } from "react";
import { StationsContext } from "../../contexts/StationsContext";
import ReactECharts from "echarts-for-react";
import "./OverviewWidget.css";
import { useOverviewStream } from "../../hooks/useOverviewStream.jsx";

export default function OverviewWidget() {
  const {
    stations,
    loading,
    error: stationsError,
  } = useContext(StationsContext);
  const { occupiedCount, error } = useOverviewStream();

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

  // const usageRate =
  //   occupiedCount !== null && totalSpaces > 0
  //     ? ((occupiedCount / totalSpaces) * 100).toFixed(2)
  //     : null;

  const chartOption = useMemo(() => {
    if (occupiedCount === null || availableSpaces === null) {
      return {
        title: {
          text: "Loading...",
          left: "center",
        },
      };
    }

    return {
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
              text: `Total Spaces\n${totalSpaces}`,
              fontSize: 18,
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
            { 
              value: occupiedCount, 
              name: "Occupied",
              itemStyle: {
                color: "#ff0000",
                borderColor: "#000",
                borderWidth: 1
              }
            },
            { 
              value: availableSpaces, 
              name: "Available",
              itemStyle: {
                color: "#4caf50",
                borderColor: "#000",
                borderWidth: 1
              }
            },
          ],
        },
      ],
    };
  }, [occupiedCount, availableSpaces, totalSpaces]);


  if (loading) return <div>Loading dashboard…</div>;
  if (error || stationsError)
    return <div className="error">Error: {(error || stationsError)?.message || error || stationsError}</div>;

  return (
      <div className="overview-widget">
        <ReactECharts
          option={chartOption}
          style={{width: "420px", height: "350px"}}
        />
      </div>
  );
}
