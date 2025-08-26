import { useParams } from "react-router";
import React, { useContext, useMemo } from "react";
import { StationsContext } from "../../contexts/StationsContext.js";
import { useOverviewStream } from "../../hooks/useOverviewStream.jsx";
import DonutChart from "../DonutChart/DonutChart.jsx";
import "./StationViewLatestCount.css";
import StatsList from "../StatsList/StatsList.jsx";
import TabContainer from "../TabContainer/TabContainer.jsx";
import HistoricalUsageChartToggle from "../HistoricalChartView/HistoricalUsageChartToggle.jsx";
import Sensors from "../SensorDisplay/SensorDisplay.jsx";

export default function StationLatestCountView() {
  const { id } = useParams();
  const stationId = +id;

  const {
    stations,
    loading: stationsLoading,
    error: stationsError,
  } = useContext(StationsContext);

  const { stationData } = useOverviewStream();
  const station = stations.find((s) => s.id === stationId);
  const usage = stationData.get(stationId);

  // All useMemo hooks must be before early returns
  const donutData = useMemo(() => {
    if (!usage) return [];
    const current = Math.min(usage.currentCount, usage.capacity);
    const remaining = Math.max(usage.capacity - usage.currentCount, 0);
    const usageRate = usage.currentCount / usage.capacity;
    
    let usageColor = "#fdd835";
    if (usageRate >= 1) {
      usageColor = "#f44336";
    } else if (usageRate >= 0.75) {
      usageColor = "#ff9800";
    }
    return [
      { value: current, name: "Current", color: usageColor },
      { value: remaining, name: "Remaining", color: "#e0e0e0" },
    ];
  }, [usage]);

  const stationStatsData = useMemo(() => {
    if (!usage) return [];
    const remaining = Math.max(usage.capacity - usage.currentCount, 0);
    return [
      {
        label: "Total Spaces",
        value: usage?.capacity?.toLocaleString() ?? "–",
        className: "capacity-stat",
      },
      {
        label: "Occupied Spaces",
        value: usage?.currentCount?.toLocaleString() ?? "–",
        className: usage?.overCapacity ? "over-capacity-stat" : "occupied-stat",
      },
      {
        label: "Available Spaces",
        value: remaining,
        className: "available-stat",
      },
    ];
  }, [usage]);

  const liveStats = useMemo(() => {
    if (!station || !usage) return null;
    const usageRate = usage.currentCount / usage.capacity;
    
    return (
      <div id="station-latest-count">
        <h2>{station.name}</h2>
        <div className="donut-wrapper">
          <div className="donut-and-stats">
            <div className="donut-area">
              <DonutChart
                data={donutData}
                centerText={`${Math.round(usageRate * 100)}%`}
                tooltipFormatter="{b}: {c}"
                height="300px"
              />
              {usage.isOverCapacity && <p className="over">Over capacity!</p>}
            </div>
            <div className="live-info">
              <StatsList stats={stationStatsData} />
            </div>
          </div>
        </div>
      </div>
    );
  }, [station, usage, donutData, stationStatsData]);

  const historicalStats = useMemo(
    () => (
      <div id="historicalUsageChart">
        <HistoricalUsageChartToggle />
      </div>
    ),
    [],
  );

  const sensorStats = useMemo(
    () => (
      <div id="sensorStats">
        <Sensors />
      </div>
    ),
    [],
  );

  const lastUpdatedText = usage?.lastUpdated
      ? new Date(usage.lastUpdated).toLocaleString()
      : "–";

  if (stationsLoading) return <p>Loading…</p>;
  if (stationsError) return <p className="error">{stationsError}</p>;
  if (!station) return <p className="error">Station not found</p>;
  if (!usage) return <p>Loading station data…</p>;

  const tabs = [
    {
      label: "Live Data",
      icon: "📊",
      content: liveStats,
    },
    {
      label: "Historical Data",
      icon: "📅",
      content: historicalStats,
    },
    {
      label: "Sensor Data",
      icon: "🤖",
      content: sensorStats,
    },
  ];

  return (
    <div className="stations-dashboard">
      <TabContainer tabs={tabs} defaultTab={0} lastUpdate={lastUpdatedText} />
    </div>
  );
}
