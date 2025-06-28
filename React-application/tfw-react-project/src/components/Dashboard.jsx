import React, { useEffect, useState } from "react";
import "./Dashboard.css";

const Dashboard = () => {
    const totalSpaces = 1668;
    const [availableSpaces, setAvailableSpaces] = useState(null);  // initially null
    const usageRate = availableSpaces !== null
        ? Math.round(100-((totalSpaces - availableSpaces) / totalSpaces) * 100)
        : null;

    useEffect(() => {
        const eventSource = new EventSource("http://localhost:8080/api/stream");

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                console.log("Received from SSE:", data);

                if (data.count !== undefined) {
                    setAvailableSpaces(data.count);
                }
            } catch (err) {
                console.error("Invalid SSE JSON:", err);
            }
        };

        eventSource.onerror = (err) => {
            console.error("SSE connection error:", err);
            eventSource.close();
        };

        return () => {
            eventSource.close();
        };
    }, []);
    return (
        <div className="dashboard">
            <main>
                <h2>Dashboard</h2>

                <div className="stats-container">
                    <div id="total">
                        <p>Total spaces</p>
                        <p>{totalSpaces}</p>
                    </div>

                    <div id="available">
                        <p>Available spaces</p>
                        <p>{availableSpaces !== null ? availableSpaces : "Loading..."}</p>
                    </div>

                    <div id="usage">
                        <p>Usage rate</p>
                        <p>{availableSpaces !== null ? `${usageRate}%` : "Loading..."}</p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
