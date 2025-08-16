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

    const option = {
        title: {
            text: "Stations Over Capacity",
            left: "center",
            top: 10,
            textStyle: {
                fontSize: 16,
            },
        },
        tooltip: {
            trigger: "item",
            formatter: "{b}: {c}",
        },
        series: [
            {
                type: "pie",
                center: ["50%", "58%"],
                radius: ["48%", "72%"],
                avoidLabelOverlap: false,
                label: {
                    show: true,
                    position: "center",
                    formatter: `Over Capacity\n${overCapacityCount} / ${totalStations}`,
                    fontSize: 18,
                    fontWeight: "bold",
                },
                labelLine: { show: false },
                data: [
                    { 
                      value: overCapacityCount, 
                      name: "Over Capacity", 
                      itemStyle: { 
                        color: "#ff0000",
                        borderColor: "#000",
                        borderWidth: 1
                      }
                    },
                    {
                      value: underCapacityCount,
                      name: "Under Capacity",
                      itemStyle: { 
                        color: "#4caf50",
                        borderColor: "#000",
                        borderWidth: 1
                      }
                    },
                ],
      },
    ],
  };

  return (
    <div className="donut-chart-container">
      <ReactECharts option={option} />
    </div>
  );
}
