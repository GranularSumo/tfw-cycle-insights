import { useState } from "react";
import CameraManager from "./CameraManager";
import StationManager from "./StationManager";

function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("stations");

    return (
        <div className="admin-page">
            <div className="tab">
                <button onClick={() => setActiveTab("stations")}
                    className={`tab-button ${activeTab === "stations" ? "active" : ""}`}>
                    Station Management</button>
                <button onClick={() => setActiveTab("cameras")}
                    className={`tab-button ${activeTab === "cameras" ? "active" : ""}`}>
                    Camera Management</button>
            </div>

            <div className="tab-content">
                {activeTab === "stations" && (
                    <div className="tab-panel">
                        <StationManager />
                    </div>
                )}
                
                {activeTab === "cameras" && (
                    <div className="tab-panel">
                        <CameraManager />
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminDashboard;