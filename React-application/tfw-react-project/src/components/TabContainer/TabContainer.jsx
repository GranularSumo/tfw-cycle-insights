import { useState } from "react";
import "./TabContainer.css";

const TabContainer = ({ tabs, defaultTab = 0, lastUpdate }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <div className="overview-tab-container">
      <div className="overview-tab-header">
        <div className="overview-tab-buttons">
          {tabs.map((tab, index) => (
            <button
              key={index}
              className={`overview-tab-button ${activeTab === index ? "active" : ""}`}
              onClick={() => setActiveTab(index)}
            >
              {tab.icon && <span className="overview-tab-icon">{tab.icon}</span>}
              <span className="overview-tab-label">{tab.label}</span>
            </button>
          ))}
        </div>
        {lastUpdate && (
          <div className="overview-tab-last-update">
            <span className="overview-last-update-text">Last updated: {lastUpdate}</span>
          </div>
        )}
      </div>
      <div className="overview-tab-content">
        {tabs[activeTab]?.content}
      </div>
    </div>
  );
};

export default TabContainer;