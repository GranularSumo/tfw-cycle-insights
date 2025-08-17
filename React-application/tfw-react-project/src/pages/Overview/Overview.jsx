import StationMap from "../../components/StationMap/StationMap.jsx";
import LiveLeaderboard from "../../components/LiveLeaderboard/LiveLeaderboard.jsx";
import OverviewWidget from "../../components/Overview/OverviewWidget.jsx";
import StationsOverCapacityDonut from "../../components/OverCapacityChart/OverCapacity.jsx";
import TabContainer from "../../components/TabContainer/TabContainer.jsx";
import "./Overview.css";

export default function Overview() {
  const dashboardContent = (
    <div className="dashboard-content">
      <div className="top-container">
        <div className="overview-widget-section">
          <div className="section-header">
            <h3 className="section-title">Network Overview</h3>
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

  const mapContent = (
    <div className="map-content">
      <div className="section-header">
        <h3 className="section-title">Usage Rates Across the Network</h3>
      </div>
      <div className="map-wrapper">
        <StationMap />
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
        <h2>Live Dashboard</h2>
        <TabContainer tabs={tabs} defaultTab={0} />
      </main>
    </div>
  );
}
