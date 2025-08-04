import StationMap from '../../components/StationMap/StationMap.jsx';
import LiveLeaderboard from "../../components/LiveLeaderboard/LiveLeaderboard.jsx";
import OverviewWidget from "../../components/Overview/OverviewWidget.jsx";
import "./Overview.css";

export default function Overview() {
    return (
        <div className="dashboard">
            <main>
                <h2>Dashboard</h2>
                <div>
                    <OverviewWidget />
                </div>
              <div className="map-container">
                <h2 className="map-subtitle">
                  Live usage data across the TfW rail network
                </h2>

                <div className="map-wrapper">
                  <StationMap />
                </div>
              </div>
                <div className="leaderboard">
                    <LiveLeaderboard />
                </div>
            </main>
        </div>
    );
}