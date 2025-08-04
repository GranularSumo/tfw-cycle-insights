import {useEffect, useState, useMemo, useContext} from "react";
import {StationsContext} from "../../contexts/StationsContext";
import "./OverviewWidget.css";

export default function OverviewWidget() {
    const {stations, loading, error} = useContext(StationsContext);
    const [occupiedCount, setOccupiedCount] = useState(null);

    const totalSpaces = useMemo(
        () =>
            stations.reduce(
                (sum, station) =>
                    sum + (typeof station.capacity === "number" ? station.capacity : 0),
                0
            ),
        [stations]
    );

    useEffect(() => {
        let isMounted = true;

        const loadInitialCount = async () => {
            try {
                const res = await fetch("api/overview/current-count");
                if (!res.ok) throw new Error(res.statusText);
                const data = await res.json();
                if(isMounted && typeof data.count === "number") {
                    setOccupiedCount(data.count);
                }
            } catch (error) {
                console.error("Initial DB fetch failed", error);
            }
        };

        loadInitialCount();

        const es = new EventSource("/api/stream");

        es.onmessage = (e) => {
            try {
                const {delta} = JSON.parse(e.data);
                if (isMounted && typeof delta === "number") {
                    setOccupiedCount(prev => (prev !== null ? prev + delta: delta));
                    console.log("Delta received: ", delta);
                }
            } catch (err) {
                console.error("Invalid SSE JSON or missing delta:", err);
            }
        };

        es.onerror = (err) => {
            console.error("SSE connection error:", err);
            es.close();
        };

        return () => {
            isMounted = false;
            es.close();
            console.log("SSE connection closed.")
        }
    }, []);

    if (loading) return <div>Loading dashboard…</div>;
    if (error) return <div className="error">Error: {error}</div>;

    const availableSpaces =
        occupiedCount !== null ? totalSpaces - occupiedCount : null;
    const usageRate =
        occupiedCount !== null && totalSpaces > 0
            ? ((occupiedCount / totalSpaces) * 100).toFixed(2)
            : null;

    return (
        <div className="dashboard">
            <main>
                <div className="stats-container">
                    <div id="total">
                        <p>Total spaces</p>
                        <p>{totalSpaces}</p>
                    </div>
                    <div id="occupied">
                        <p>Occupied spaces</p>
                        <p>{occupiedCount ?? "Connecting…"}</p>
                    </div>
                    <div id="available">
                        <p>Available spaces</p>
                        <p>{availableSpaces ?? "Calculating…"}</p>
                    </div>
                    <div id="usage">
                        <p>Usage rate</p>
                        <p>{usageRate != null ? `${usageRate}%` : "Calculating…"}</p>
                    </div>
                </div>
            </main>
        </div>
    );
}