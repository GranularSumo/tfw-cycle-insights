import { useParams } from "react-router";
import { useContext, useEffect, useState } from "react";
import { StationsContext } from "../../contexts/StationsContext.js";
import { useOverviewStream } from "../../hooks/useOverviewStream.jsx";
import "./StationViewLatestCount.css";
import CircularGauge from "../StationGauge/CircularGauge.jsx";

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
  const [err, setErr] = useState(null);

  const lastUpdatedText = usage?.lastUpdated
    ? new Date(usage.lastUpdated).toLocaleString()
    : "–";

  // Show loading while stations are loading OR while station data is still being initialized
  if (stationsLoading) return <p>Loading…</p>;
  if (stationsError || err) return <p className="error">{stationsError || err}</p>;
  if (!station) return <p className="error">Station not found</p>;
  
  // Show loading if station data hasn't loaded yet (but we know the station exists)
  if (!usage) return <p>Loading station data…</p>;

  return (
    <div id="station-latest-count">
      <h2>{station.name}</h2>

      <div className="circular-gauge">
        <h3> Live Usage</h3>
        <br />
        <div className="gauge-box">
          <CircularGauge usage={usage.usageRate} />
          {usage.isOverCapacity && <p className="over">Over capacity!</p>}
          <br />
        </div>
      </div>

      <div className="live-info">
        <p>
          <strong>Capacity :</strong> {usage.capacity}
        </p>
        <p>
          <strong>Current :</strong> {usage.currentCount}
        </p>
        <p>
          <strong>Last&nbsp;Updated:</strong> {lastUpdatedText}
        </p>
      </div>
    </div>
  );
}
