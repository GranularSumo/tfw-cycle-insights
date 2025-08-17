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

  const usageRate = useMemo(() => {
    return occupiedCount !== null && totalSpaces > 0
      ? ((occupiedCount / totalSpaces) * 100).toFixed(1)
      : null;
  }, [occupiedCount, totalSpaces]);

  const chartOption = useMemo(() => {
    return {
      tooltip: {
        trigger: "item",
        formatter: "{b}: {c} spaces ({d}%)",
      },
      graphic: {
        type: 'text',
        left: 'center',
        top: 'center',
        style: {
          text: usageRate ? `${usageRate}%` : 'Loading...',
          fontSize: 18,
          fontWeight: 'bold',
          fill: '#333'
        }
      },
      series: [
        {
          name: "Spaces",
          type: "pie",
          center: ["50%", "50%"],
          radius: ["40%", "70%"],
          avoidLabelOverlap: false,
          label: {
            show: true,
            position: 'outside',
            formatter: '{c}',
            fontWeight: 'bold',
          },
          labelLine: {
            show: true,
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
  }, [occupiedCount, availableSpaces, usageRate]);


  if (loading) return <div>Loading dashboard…</div>;
  if (error || stationsError)
    return <div className="error">Error: {(error || stationsError)?.message || error || stationsError}</div>;

  return (
    <div className="overview-widget">
      <div className="overview-content">
        <div className="overview-stats">
          <div className="stat-item">
            <span className="stat-label">Total Spaces</span>
            <span className="stat-value">{totalSpaces.toLocaleString()}</span>
          </div>
          <div className="stat-item occupied-stat">
            <span className="stat-label">Occupied Spaces</span>
            <span className="stat-value">{occupiedCount?.toLocaleString() ?? 'Loading...'}</span>
          </div>
          <div className="stat-item available-stat">
            <span className="stat-label">Available Spaces</span>
            <span className="stat-value">{availableSpaces?.toLocaleString() ?? 'Loading...'}</span>
          </div>
        </div>
        <div className="overview-chart">
          <ReactECharts
            option={chartOption}
            style={{width: "100%", height: "250px"}}
          />
        </div>
      </div>
    </div>
  );
}
