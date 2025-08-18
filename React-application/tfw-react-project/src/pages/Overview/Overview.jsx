import React, { useContext, useState, useMemo, useEffect } from "react";
import StationMap from "../../components/StationMap/StationMap.jsx";
import LiveLeaderboard from "../../components/LiveLeaderboard/LiveLeaderboard.jsx";
import OverviewWidget from "../../components/Overview/OverviewWidget.jsx";
import StationsOverCapacityDonut from "../../components/OverCapacityChart/OverCapacity.jsx";
import TabContainer from "../../components/TabContainer/TabContainer.jsx";
import { StationsContext } from "../../contexts/StationsContext.js";
import { useOverviewStream } from "../../hooks/useOverviewStream.jsx";
import "./Overview.css";

export default function Overview() {
  const [hoveredUsageRange, setHoveredUsageRange] = useState(null);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const { lastUpdate } = useOverviewStream();

  // Update current time every second to show relative time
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

  const dashboardContent = (
    <div className="dashboard-content">
      <div className="top-container">
        <div className="overview-widget-section">
          <div className="section-header">
            <h3 className="section-title">Parking Occupancy Summary</h3>
          </div>
          <div className="overview-widget">
            <OverviewWidget />
          </div>
        </div>
        <div className="capacity-widget-section">
          <div className="section-header">
            <h3 className="section-title">Stations Over Capacity</h3>
          </div>
          <div className="capacity-widget">
            <StationsOverCapacityDonut />
          </div>
        </div>
      </div>
      
      <div className="leaderboard-section">
        <div className="section-header">
          <h3 className="section-title">Top 5 Stations by Usage</h3>
        </div>
        <div className="leaderboard">
          <LiveLeaderboard />
        </div>
      </div>
    </div>
  );

  const MapLegend = ({ setHoveredUsageRange }) => {
    const { stations } = useContext(StationsContext);
    const { stationData } = useOverviewStream();
    
    const getStationCounts = () => {
      if (!stations.length || !stationData.size) return { low: 0, high: 0, over: 0 };
      
      let low = 0, high = 0, over = 0;
      
      Array.from(stationData.values()).forEach(data => {
        const usage = data.usageRate || 0;
        if (usage >= 1) over++;
        else if (usage >= 0.5) high++;
        else low++;
      });
      
      return { low, high, over };
    };
    
    const counts = getStationCounts();
    const totalStations = stations.length;
    
    return (
      <div className="map-legend-container">
        <div className="map-legend">
          <h4 className="legend-title">Usage Rate Legend</h4>
          <div className="legend-items">
            <div className="legend-item" 
                 onMouseEnter={() => setHoveredUsageRange('low')}
                 onMouseLeave={() => setHoveredUsageRange(null)}>
              <div className="legend-color" style={{backgroundColor: '#ffeb3b', border: '1px solid #000'}}></div>
              <span>Low Usage (0-50%)</span>
              <span className="station-count">{counts.low}</span>
            </div>
            <div className="legend-item"
                 onMouseEnter={() => setHoveredUsageRange('high')}
                 onMouseLeave={() => setHoveredUsageRange(null)}>
              <div className="legend-color" style={{backgroundColor: '#ff9800', border: '1px solid #000'}}></div>
              <span>High Usage (50-99%)</span>
              <span className="station-count">{counts.high}</span>
            </div>
            <div className="legend-item"
                 onMouseEnter={() => setHoveredUsageRange('over')}
                 onMouseLeave={() => setHoveredUsageRange(null)}>
              <div className="legend-color" style={{backgroundColor: '#f44336', border: '1px solid #000'}}></div>
              <span>Over Capacity (100%+)</span>
              <span className="station-count">{counts.over}</span>
            </div>
          </div>
          
          <div className="legend-divider"></div>
          
          <div className="legend-stats">
            <div className="stat-row">
              <span className="stat-label">Total Stations:</span>
              <span className="stat-value">{totalStations}</span>
            </div>
          </div>
          
          <div className="legend-note">
            <p>Usage rates represent cycle parking occupancy at each station.</p>
          </div>
        </div>
        <div className="map-keys-card">
          <h4 className="legend-title-rail">Rail Lines</h4>
          <img src="/TfW_map_keys.svg" alt="Rail Line Colors" className="map-keys-image" />
        </div>
      </div>
    );
  };

  const mapContent = (
    <div className="map-content">
      <div className="map-container-with-legend">
        <MapLegend setHoveredUsageRange={setHoveredUsageRange} />
        <div className="map-wrapper">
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
    <div className="dashboard">
      <main>
        {/*<h2>Live Dashboard</h2>*/}
        <TabContainer tabs={tabs} defaultTab={0} lastUpdate={formatLastUpdate} />
      </main>
    </div>
  );
}
