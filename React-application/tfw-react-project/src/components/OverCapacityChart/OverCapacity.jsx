import React, { useEffect, useState, useContext, useRef } from "react";
import ReactECharts from "echarts-for-react";
import { StationsContext } from "../../contexts/StationsContext.js";
import "./OverCapacity.css";
import { ENDPOINTS } from "../../api.js";

export default function StationsOverCapacityDonut() {
  const { stations } = useContext(StationsContext);
  const [overCapacityCount, setOverCapacityCount] = useState(0);
  const stationsStateRef = useRef(new Map());

  useEffect(() => {
    const initializeStationStates = async () => {
      const stationStates = new Map();

      const results = await Promise.all(
        stations.map(async (station) => {
          const res = await fetch(ENDPOINTS.STATION_CURRENT_USAGE(station.id));
          const usage = await res.json();
          const isOver = station.capacity > 0 && usage.currentCount >= station.capacity;
          stationStates.set(station.id, isOver);
          return isOver;
        }),
      );
      stationsStateRef.current = stationStates;
      setOverCapacityCount(results.filter(Boolean).length);
    };

    initializeStationStates();

    // SSE global listener
    const es = new EventSource(ENDPOINTS.OVERVIEW_STREAM());
    es.onmessage = (e) => {
      try {
        const { stationId } = JSON.parse(e.data);

        fetch(ENDPOINTS.STATION_CURRENT_USAGE(stationId))
          .then((res) => res.json())
          .then((usage) => {
            const station = stations.find((s) => s.id === stationId);
            if (!station) return;

            const isOverNow = station.capacity > 0 && usage.currentCount >= station.capacity;
            const wasOver = stationsStateRef.current.get(stationId) || false;

            stationsStateRef.current.set(stationId, isOverNow);

            if (isOverNow && !wasOver) {
              setOverCapacityCount((prev) => prev + 1);
            } else if (!isOverNow && wasOver) {
              setOverCapacityCount((prev) => prev - 1);
            }
          });
      } catch (err) {
        console.error("Invalid SSE JSON: " + err);
      }
    };

    return () => {
      es.close();
    };
  }, [stations]);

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
