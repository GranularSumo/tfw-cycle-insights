import React, { useContext, useState, useMemo, useEffect, memo } from "react";
import StationMap from "../../components/StationMap/StationMap.jsx";
import LiveLeaderboard from "../../components/LiveLeaderboard/LiveLeaderboard.jsx";
import DonutChart from "../../components/DonutChart/DonutChart.jsx";
import StatsList from "../../components/StatsList/StatsList.jsx";
import DashboardCard from "../../components/DashboardCard/DashboardCard.jsx";
import TabContainer from "../../components/TabContainer/TabContainer.jsx";
import { StationsContext } from "../../contexts/StationsContext.js";
import { useOverviewStream } from "../../hooks/useOverviewStream.jsx";
import "./Overview.css";

// Memoized MapLegend component moved outside to prevent recreation on every render
const MapLegend = memo(({ setHoveredUsageRange }) => {
  const { stations } = useContext(StationsContext);
  const { stationData } = useOverviewStream();
  
  // Create a stable string representation of the usage rates for memoization
  const usageRatesKey = useMemo(() => {
    if (!stationData.size) return '';
    const rates = Array.from(stationData.values()).map(d => Math.round((d.usageRate || 0) * 100));
    return rates.sort((a, b) => a - b).join(',');
  }, [stationData]);

  const counts = useMemo(() => {
    if (!stations.length || !stationData.size) return { low: 0, high: 0, over: 0 };
    
    let low = 0, high = 0, over = 0;
    
    Array.from(stationData.values()).forEach(data => {
      const usage = data.usageRate || 0;
      if (usage >= 1) over++;
      else if (usage >= 0.5) high++;
      else low++;
    });
    
    return { low, high, over };
  }, [stations.length, usageRatesKey]);
  
  const totalStations = stations.length;
  
  return (
    <div className="overview-map-legend-container">
      <div className="overview-map-legend">
        <h4 className="overview-legend-title">Usage Rate Legend</h4>
        <div className="overview-legend-items">
          <div className="overview-legend-item" 
               onMouseEnter={() => setHoveredUsageRange('low')}
               onMouseLeave={() => setHoveredUsageRange(null)}>
            <div className="overview-legend-color" style={{backgroundColor: '#ffe561', border: '1px solid #000'}}></div>
            <span>Low Usage (0-50%)</span>
            <span className="overview-station-count">{counts.low}</span>
          </div>
          <div className="overview-legend-item"
               onMouseEnter={() => setHoveredUsageRange('high')}
               onMouseLeave={() => setHoveredUsageRange(null)}>
            <div className="overview-legend-color" style={{backgroundColor: '#ffa726', border: '1px solid #000'}}></div>
            <span>High Usage (50-99%)</span>
            <span className="overview-station-count">{counts.high}</span>
          </div>
          <div className="overview-legend-item"
               onMouseEnter={() => setHoveredUsageRange('over')}
               onMouseLeave={() => setHoveredUsageRange(null)}>
            <div className="overview-legend-color" style={{backgroundColor: '#ef5350', border: '1px solid #000'}}></div>
            <span>Over Capacity (100%+)</span>
            <span className="overview-station-count">{counts.over}</span>
          </div>
        </div>
        
        <div className="overview-legend-divider"></div>
        
        <div className="overview-legend-stats">
          <div className="overview-stat-row">
            <span className="overview-stat-label">Total Stations:</span>
            <span className="overview-stat-value">{totalStations}</span>
          </div>
        </div>
        
        <div className="overview-legend-note">
          <p>Usage rates represent cycle parking occupancy at each station.</p>
        </div>
      </div>
      <div className="overview-map-keys-card">
        <h4 className="overview-legend-title-rail">Rail Lines</h4>
        <img src="/TfW_map_keys.svg" alt="Rail Line Colors" className="overview-map-keys-image" />
      </div>
    </div>
  );
});

export default function Overview() {
  const [hoveredUsageRange, setHoveredUsageRange] = useState(null);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const { stations, loading, error: stationsError } = useContext(StationsContext);
  const { lastUpdate, occupiedCount, stationData, error } = useOverviewStream();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  
  const formatLastUpdate = useMemo(() => {
    if (!lastUpdate) return 'Never';
    const updateTime = new Date(lastUpdate);
    const diffSeconds = Math.max(0, Math.floor((currentTime - updateTime) / 1000));
    
    if (diffSeconds < 60) return `${diffSeconds}s ago`;
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    return updateTime.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }, [lastUpdate, currentTime]);


  const totalSpaces = useMemo(
    () =>
      stations.reduce(
        (sum, station) =>
          sum + (typeof station.capacity === "number" ? station.capacity : 0),
        0,
      ),
    [stations],
  );

  const availableSpaces = occupiedCount !== null ? totalSpaces - occupiedCount : null;

  const usageRate = useMemo(() => {
    return occupiedCount !== null && totalSpaces > 0
      ? ((occupiedCount / totalSpaces) * 100).toFixed(1)
      : null;
  }, [occupiedCount, totalSpaces]);

  const spaceChartData = useMemo(() => {
    return [
      { 
        value: occupiedCount, 
        name: "Occupied",
        color: "#ef5350"
      },
      { 
        value: availableSpaces, 
        name: "Available",
        color: "#7ec850"
      },
    ];
  }, [occupiedCount, availableSpaces]);

  const spaceStatsData = useMemo(() => {
    return [
      {
        label: "Total Spaces",
        value: totalSpaces.toLocaleString(),
        className: ""
      },
      {
        label: "Occupied Spaces", 
        value: occupiedCount?.toLocaleString() ?? 'Loading...',
        className: "occupied-stat"
      },
      {
        label: "Available Spaces",
        value: availableSpaces?.toLocaleString() ?? 'Loading...',
        className: "available-stat"
      }
    ];
  }, [totalSpaces, occupiedCount, availableSpaces]);

  // Capacity Chart Data
  const capacityAnalysis = useMemo(() => {
    if (!stations.length || !stationData.size) {
      return { 
        overCapacityStations: [], 
        underCapacityStations: [],
        overCapacityCount: 0 
      };
    }
    
    const overCapacityStations = [];
    const underCapacityStations = [];
    
    stations.forEach(station => {
      const data = stationData.get(station.id);
      if (data?.isOverCapacity) {
        overCapacityStations.push(station.name);
      } else {
        underCapacityStations.push(station.name);
      }
    });
    
    return {
      overCapacityStations,
      underCapacityStations,
      overCapacityCount: overCapacityStations.length
    };
  }, [stations, stationData]);

  const totalStations = stations.length;
  const underCapacityCount = totalStations - capacityAnalysis.overCapacityCount;
  
  const overCapacityPercentage = useMemo(() => {
    return totalStations > 0 ? ((capacityAnalysis.overCapacityCount / totalStations) * 100).toFixed(1) : "0.0";
  }, [capacityAnalysis.overCapacityCount, totalStations]);

  const capacityChartData = useMemo(() => {
    return [
      { 
        value: capacityAnalysis.overCapacityCount, 
        name: "Over",
        color: "#ef5350",
        stations: capacityAnalysis.overCapacityStations
      },
      {
        value: underCapacityCount,
        name: "Under", 
        color: "#7ec850",
        stations: capacityAnalysis.underCapacityStations
      },
    ];
  }, [capacityAnalysis, underCapacityCount]);

  const capacityStatsData = useMemo(() => {
    return [
      {
        label: "Total Stations",
        value: totalStations,
        className: ""
      },
      {
        label: "Over Capacity",
        value: capacityAnalysis.overCapacityCount,
        className: "over-capacity-stat"
      },
      {
        label: "Under Capacity", 
        value: underCapacityCount,
        className: "under-capacity-stat"
      }
    ];
  }, [totalStations, capacityAnalysis.overCapacityCount, underCapacityCount]);

  if (loading) return <div>Loading dashboard…</div>;
  if (error || stationsError)
    return <div className="error">Error: {(error || stationsError)?.message || error || stationsError}</div>;

  const dashboardContent = (
    <div className="overview-dashboard-content">
      <div className="overview-top-container">
        <DashboardCard title="Network-wide Space Usage">
          <div className="overview-chart-widget">
            <div className="overview-chart-content">
              <StatsList stats={spaceStatsData} />
              <div className="overview-chart-area">
                <DonutChart
                  data={spaceChartData}
                  centerText={usageRate ? `${usageRate}%` : 'Loading...'}
                  tooltipFormatter="{b}<br/>Count: {c} Spaces ({d}%)"
                  height="250px"
                />
              </div>
            </div>
          </div>
        </DashboardCard>
        <DashboardCard title="Station Capacity Status">
          <div className="overview-chart-widget">
            <div className="overview-chart-content">
              <StatsList stats={capacityStatsData} />
              <div className="overview-chart-area">
                <DonutChart
                  data={capacityChartData}
                  centerText={`${overCapacityPercentage}%`}
                  tooltipFormatter="{b} Capacity<br/>Count: {c} Station(s) ({d}%)"
                  height="250px"
                />
              </div>
            </div>
          </div>
        </DashboardCard>
      </div>
      
      <DashboardCard title="Top 5 Stations by Usage">
        <div className="overview-leaderboard">
          <LiveLeaderboard />
        </div>
      </DashboardCard>
    </div>
  );


  const mapContent = (
    <div className="overview-map-content">
      <div className="overview-map-container-with-legend">
        <MapLegend setHoveredUsageRange={setHoveredUsageRange} />
        <div className="overview-map-wrapper">
          <StationMap hoveredUsageRange={hoveredUsageRange} />
        </div>
      </div>
    </div>
  );

  const tabs = [
    {
      label: "Overview",
      icon: "📊",
      content: dashboardContent
    },
    {
      label: "Network Map",
      icon: "🗺️",
      content: mapContent
    }
  ];

  return (
    <div className="overview-dashboard">
        <TabContainer tabs={tabs} defaultTab={0} lastUpdate={formatLastUpdate} />
    </div>
  );
}
