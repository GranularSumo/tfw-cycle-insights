import { useState } from "react";
import "./TabContainer.css";

const TabContainer = ({ tabs, defaultTab = 0, lastUpdate }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <div className="tab-container">
      <div className="tab-header">
        <div className="tab-buttons">
          {tabs.map((tab, index) => (
            <button
              key={index}
              className={`tab-button ${activeTab === index ? "active" : ""}`}
              onClick={() => setActiveTab(index)}
            >
              {tab.icon && <span className="tab-icon">{tab.icon}</span>}
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </div>
        {lastUpdate && (
          <div className="tab-last-update">
            <span className="last-update-text">Last updated: {lastUpdate}</span>
          </div>
        )}
      </div>
      <div className="tab-content">
        {tabs[activeTab]?.content}
      </div>
    </div>
  );
};

export default TabContainer;