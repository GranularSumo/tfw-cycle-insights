import React from "react";
import "./StatsList.css";

export default function StatsList({ stats }) {
  return (
    <div className="stats-list">
      {stats.map((stat, index) => (
        <div 
          key={index} 
          className={`stat-item ${stat.className || ''}`}
        >
          <span className="stat-label">{stat.label}</span>
          <span className="stat-value">{stat.value}</span>
        </div>
      ))}
    </div>
  );
}