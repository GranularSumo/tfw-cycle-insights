import { useState } from "react";
import "./AdminDashboard.css";
import CameraManager from "./CameraManager";
import ManualUpload from "./ManualUpload";
import StationManager from "./StationManager";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("stations");

  return (
    <div className="admin-page">
      <div className="tab">
        <button
          onClick={() => setActiveTab("stations")}
          className={`tab-button ${activeTab === "stations" ? "active" : ""}`}
        >
          Station Management
        </button>
        <button
          onClick={() => setActiveTab("cameras")}
          className={`tab-button ${activeTab === "cameras" ? "active" : ""}`}
        >
          Camera Management
        </button>
        <button
          onClick={() => setActiveTab("detection")}
          className={`tab-button ${activeTab === "detection" ? "active" : ""}`}
        >
          Manual Detection
        </button>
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

        {activeTab === "detection" && (
          <div className="tab-panel">
            <ManualUpload />
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
