import React, { useMemo, useContext } from "react";
import ReactECharts from "echarts-for-react";
import { StationsContext } from "../../contexts/StationsContext.js";
import { useOverviewStream } from "../../hooks/useOverviewStream.jsx";
import "./OverCapacity.css";

export default function StationsOverCapacityDonut() {
  const { stations } = useContext(StationsContext);
  const { stationData } = useOverviewStream();

  const overCapacityCount = useMemo(() => {
    if (!stations.length || !stationData.size) return 0;

    return Array.from(stationData.values()).filter(data => data.isOverCapacity).length;
  }, [stations, stationData]);

  const totalStations = stations.length;
  const underCapacityCount = totalStations - overCapacityCount;
  
  const overCapacityPercentage = useMemo(() => {
    return totalStations > 0 ? ((overCapacityCount / totalStations) * 100).toFixed(1) : "0.0";
  }, [overCapacityCount, totalStations]);

    const option = useMemo(() => ({
        tooltip: {
            trigger: "item",
            formatter: "{b}: {c} stations ({d}%)",
        },
        graphic: {
            type: 'text',
            left: 'center',
            top: 'center',
            style: {
                text: `${overCapacityPercentage}%`,
                fontSize: 18,
                fontWeight: 'bold',
                fill: '#333'
            }
        },
        series: [
            {
                type: "pie",
                center: ["50%", "50%"],
                radius: ["40%", "70%"],
                avoidLabelOverlap: false,
                label: {
                    show: true,
                    position: 'outside',
                    formatter: '{c}',
                    fontWeight: 'bold',
                },
                labelLine: { show: true },
                data: [
                    { 
                      value: overCapacityCount, 
                      name: "Over", 
                      itemStyle: { 
                        color: "#ff0000",
                        borderColor: "#000",
                        borderWidth: 1
                      }
                    },
                    {
                      value: underCapacityCount,
                      name: "Under",
                      itemStyle: { 
                        color: "#4caf50",
                        borderColor: "#000",
                        borderWidth: 1
                      }
                    },
                ],
      },
    ],
  }), [overCapacityCount, underCapacityCount, overCapacityPercentage]);

  return (
    <div className="overview-widget">
      <div className="capacity-overview-content">
        <div className="capacity-overview-stats">
          <div className="capacity-stat-item">
            <span className="stat-label">Total Stations</span>
            <span className="stat-value">{totalStations}</span>
          </div>
          <div className="capacity-stat-item over-capacity-stat">
            <span className="stat-label">Over Capacity</span>
            <span className="capacity-stat-value">{overCapacityCount}</span>
          </div>
          <div className="capacity-stat-item under-capacity-stat">
            <span className="stat-label">Under Capacity</span>
            <span className="capacity-stat-value">{underCapacityCount}</span>
          </div>
        </div>
        <div className="capacity-overview-chart">
          <ReactECharts 
            option={option} 
            style={{width: "100%", height: "250px"}}
          />
        </div>
      </div>
    </div>
  );
}
