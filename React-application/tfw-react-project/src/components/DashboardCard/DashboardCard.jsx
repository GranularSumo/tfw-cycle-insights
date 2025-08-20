import React from "react";
import "./DashboardCard.css";

export default function DashboardCard({ title, children }) {
  return (
    <div className="dashboard-card">
      <div className="section-header">
        <h3 className="section-title">{title}</h3>
      </div>
      <div className="dashboard-card-content">
        {children}
      </div>
    </div>
  );
}