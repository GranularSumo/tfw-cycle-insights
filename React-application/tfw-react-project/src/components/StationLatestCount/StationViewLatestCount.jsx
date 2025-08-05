import { useParams } from "react-router";
import { useContext, useEffect, useState } from "react";
import { StationsContext } from "../../contexts/StationsContext.js";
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
  const station = stations.find((s) => s.id === stationId);

  const [usage, setUsage] = useState(null);
  const [err, setErr] = useState(null);

  const lastUpdatedText = usage?.lastUpdated
    ? new Date(usage.lastUpdated).toLocaleString()
    : "–";

  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/stations/${stationId}/current-usage`);
        if (!res.ok) throw new Error(res.statusText);
        const body = await res.json();
        if (live) setUsage(body);
      } catch (e) {
        if (live) setErr(e.message);
      }
    };
    load();
    const id = setInterval(load, 5000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [stationId]);

    useEffect(() => {
        let live = true;
        const fetchInitialUsage = async () => {
            try {
                const res = await fetch(`/api/stations/${stationId}/current-usage`);
                if (!res.ok) throw new Error(res.statusText);
                const body = await res.json();
                if (live) setUsage(body);
            } catch (e) {
                if (live) setErr(e.message);
            }
        };
        fetchInitialUsage();
        return () => {
            live = false;
        };
    }, [stationId]);

    useEffect(() => {
        if (!usage) return;
        let isMounted = true;

        const es = new EventSource(`/api/stations/${stationId}/stream`);

        es.onmessage = (e) => {
            try {
                const {delta, timestamp, stationId} = JSON.parse(e.data);
                console.log("SSE update from Station: ", stationId)
                if (isMounted) {
                    setUsage(prev => {
                        const updatedCount = (prev?.currentCount || 0) + delta;
                        const usageRate = (updatedCount / prev.capacity) ;
                        return {
                            ...prev,
                            currentCount: updatedCount,
                            lastUpdated: timestamp,
                            usageRate,
                            overCapacity: updatedCount > prev.capacity,
                        };
                    });
                }
            } catch(err) {
                console.error("Invalid SSE JSON: " + err);
            }
        };

        return () => {
            isMounted = false;
            es.close();
        };
    }, [stationId, usage]);

    if (stationsLoading || !usage) return <p>Loading…</p>;
    if (stationsError || err) return <p className="error">{stationsError || err}</p>;
    if (!station) return <p className="error">Station not found</p>;

      <div className="circular-gauge">
        <h3> Live Usage</h3>
        <br />
        <div className="gauge-box">
          <CircularGauge usage={usage.usageRate} />
          {usage.overCapacity && <p className="over">Over capacity!</p>}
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
