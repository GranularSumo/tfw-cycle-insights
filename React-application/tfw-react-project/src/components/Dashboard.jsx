import React from "react";
import "./Dashboard.css";

const Dashboard = () => {
    const totalSpaces = 1668;
    const availableSpaces = 743;
    const usageRate = Math.round(((totalSpaces - availableSpaces) / totalSpaces) * 100);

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
                        <p>{availableSpaces}</p>
                    </div>

                    <div id="usage">
                        <p>Usage rate</p>
                        <p>{usageRate}%</p>
                    </div>
                </div>
            </main>

        </div>
    );
};

export default Dashboard;
