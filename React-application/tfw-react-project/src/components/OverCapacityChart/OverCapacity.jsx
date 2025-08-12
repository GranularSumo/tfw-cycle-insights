import React, { useEffect, useState, useContext } from "react";
import ReactECharts from "echarts-for-react";
import { StationsContext } from "../../contexts/StationsContext.js";

export default function StationsOverCapacityDonut() {
    const { stations } = useContext(StationsContext);
    const [overCapacityCount, setOverCapacityCount] = useState(0);

    useEffect(() => {
        let isMounted = true;

        const fetchInitialCounts = async () => {
            try {
                const results = await Promise.all(
                    stations.map(async (station) => {
                        const res = await fetch(`/api/stations/${station.id}/current-usage`);
                        const usage = await res.json();
                        return usage.currentCount > station.capacity;
                    })
                );
                if (isMounted) {
                    setOverCapacityCount(results.filter(Boolean).length);
                }
            } catch (err) {
                console.error("Failed to fetch over capacity data:", err);
            }
        };

        fetchInitialCounts();

        // SSE global listener
        const es = new EventSource(`/api/stream`);
        es.onmessage = (e) => {
            try {
                const { delta, stationId } = JSON.parse(e.data);
                console.log(delta);
                setOverCapacityCount((prevCount) => {
                    const station = stations.find((s) => s.id === stationId);
                    if (!station) return prevCount;

                    fetch(`/api/stations/${stationId}/current-usage`)
                        .then((res) => res.json())
                        .then((usage) => {
                            setOverCapacityCount((current) => {
                                const isOver = usage.currentCount > station.capacity;
                                const wasOver = station.currentCount > station.capacity;
                                if (isOver && !wasOver) return current + 1;
                                if (!isOver && wasOver) return current - 1;
                                return current;
                            });
                        });
                    return prevCount;
                });
            } catch (err) {
                console.error("Invalid SSE JSON: " + err);
            }
        };

        return () => {
            isMounted = false;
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
                center: ["50%", "50%"],
                radius: ["41%", "61%"],
                avoidLabelOverlap: false,
                label: {
                    show: true,
                    position: "center",
                    formatter: `${overCapacityCount} / ${totalStations}`,
                    fontSize: 20,
                    fontWeight: "bold",
                },
                emphasis: {
                    label: { show: true, fontSize: 22, fontWeight: "bold" },
                },
                labelLine: { show: false },
                data: [
                    { value: overCapacityCount, name: "Over Capacity", itemStyle: { color: "#ff0000" } },
                    { value: underCapacityCount, name: "Under Capacity", itemStyle: { color: "#4caf50" } },
                ],
            },
        ],
    };

    return (
        <div style={{ width: "350px", height: "350px" }}>
            <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
        </div>
    );
}
