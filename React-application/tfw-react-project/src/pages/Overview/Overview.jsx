import StationMap from "../../components/StationMap/StationMap.jsx";
import LiveLeaderboard from "../../components/LiveLeaderboard/LiveLeaderboard.jsx";
import OverviewWidget from "../../components/Overview/OverviewWidget.jsx";
import StationsOverCapacityDonut from "../../components/OverCapacityChart/OverCapacity.jsx";
import "./Overview.css";

export default function Overview() {
  return (
    <div className="dashboard">
      <main>
        <h2>Live Dashboard</h2>
        <div className="top-container">
        <div className="overview-widget">
          <OverviewWidget />
        </div>
          <div>
            <StationsOverCapacityDonut />
          </div>
        </div>
        <div className="leaderboard">
          <LiveLeaderboard />
        </div>
        <div className="map-container">
          <h2 className="map-subtitle">
            Usage Rates Across the Network
          </h2>

          <div className="map-wrapper">
            <StationMap />
          </div>
        </div>
      </main>
    </div>
  );
}
