import React, { useContext, useMemo, useRef } from "react";
import { StationsContext } from "../../contexts/StationsContext";
import ReactECharts from "echarts-for-react";
import { useNavigate } from "react-router-dom";
import "./LiveLeaderboard.css";
import { useOverviewStream } from "../../hooks/useOverviewStream.jsx";

const LiveLeaderboard = () => {
  const { stations } = useContext(StationsContext);
  const navigate = useNavigate();
  const { stationData } = useOverviewStream();

  const prevTopOrderRef = useRef([]);

  const topFiveStations = useMemo(() => {
    if (!stations.length || !stationData.size) return [];

    const ranked = stations
        .map((s) => {
          const data = stationData.get(s.id);
          return { 
            id: s.id, 
            name: s.name, 
            usage: data?.usageRate ?? 0 
          };
        })
        .sort((a, b) => (b.usage ?? 0) - (a.usage ?? 0));

    const topIds = new Set(ranked.slice(0, 5).map((r) => r.id));

    const prevOrder = prevTopOrderRef.current;
    const current = stations
        .filter((s) => topIds.has(s.id))
        .map((s) => {
          const data = stationData.get(s.id);
          return { 
            id: s.id, 
            name: s.name, 
            usage: data?.usageRate ?? 0 
          };
        });

    const prevIndex = new Map(prevOrder.map((id, idx) => [id, idx]));
    current.sort((a, b) => {
      const ia = prevIndex.has(a.id) ? prevIndex.get(a.id) : Number.POSITIVE_INFINITY;
      const ib = prevIndex.has(b.id) ? prevIndex.get(b.id) : Number.POSITIVE_INFINITY;
      return ia - ib;
    });

    prevTopOrderRef.current = current.map((c) => c.id);

    return current;
  }, [stations, stationData]);

  const option = useMemo(() => {
    if (!topFiveStations.length) {
      return { title: { text: "Loading Top 5 Stations...", left: "center" } };
    }

    const source = topFiveStations.map((s) => ({
      id: s.id,
      name: s.name,
      value: Math.round((s.usage ?? 0) * 100), // percentage
    }));

    return {
      title: { text: "", left: "center" },
      grid: { top: 60, bottom: 30, left: 150, right: 30 },
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow"
        },
        formatter: (params) => {
          const stationName = params[0].data.name;
          const data = stationData.get(params[0].data.id);
          if (!data) return `${stationName}: No live data available`;
          
          const usagePercent = Math.round((data.usageRate || 0) * 100);
          const occupied = data.currentCount || 0;
          const capacity = data.capacity || 0;
          const available = Math.max(0, capacity - occupied);
          
          return `
            <div style="padding: 8px;">
              <strong>${stationName}</strong><br/>
              <div style="margin-top: 6px;">
                <div style="color: #666;">Usage Rate: <strong style="color: ${usagePercent >= 100 ? '#f44336' : usagePercent >= 50 ? '#ff9800' : '#4caf50'}">${usagePercent}%</strong></div>
                <div style="color: #666; margin-top: 2px;">Available: <strong style="color: #4caf50">${available}</strong></div>
                <div style="color: #666; margin-top: 2px;">Occupied: <strong style="color: #f44336">${occupied}</strong></div>
                <div style="color: #666; margin-top: 2px;">Total Capacity: <strong>${capacity}</strong></div>
              </div>
            </div>
          `;
        } },

      dataset: { source },

      xAxis: {
        type: "value",
        max: Math.ceil((Math.max(...source.map(s => s.value)) + 20) / 20) * 20,
        axisLabel: { formatter:  "{value}%" },
      },
      yAxis: {
        type: "category",
        inverse: true,
        max: 4,
        axisLabel: { show: true, fontSize: 12 },
        axisLine: { show: true, lineStyle: { color: "#333", width: 1 } },
        animationDuration: 500,
        animationDurationUpdate: 300,
        animationEasingUpdate: "cubicOut",
      },

      series: [
        {
          id: "usage",
          type: "bar",
          realtimeSort: true,
          seriesLayoutBy: "column",
          encode: { x: "value", y: "name" },
          label: {
            show: true,
            position: "right",
            valueAnimation: true,
            formatter: (params) => `${params.data.value}%`,
          },
          itemStyle: {
            borderColor: "#333",
            borderWidth: 1,
            shadowColor: 'rgba(0, 0, 0, 0.3)',
            shadowBlur: 8,
            shadowOffsetX: 3,
            shadowOffsetY: 3,
            color: (p) => {
              const v = p.data.value;
              if (v >= 100) return "#ff0000";
              if (v >= 50) return "#ff9800";
              return "#ffeb3b";
            },
          },
          z: 1,
        },
      ],

      animationDuration: 300,
      // animationDurationUpdate: 500,
      animationEasing: "cubicOut",
      animationEasingUpdate: "cubicOut",
    };
  }, [topFiveStations, stationData]);

  const onEvents = useMemo(
      () => ({
        click: (params) => {
          const name = params?.name;
          const s = stations.find((st) => st.name === name);
          if (s?.id) navigate(`/stations/${s.id}`);
        },
      }),
      [stations, navigate]
  );

  return (
      <div className="leaderboard">
        <ReactECharts
            option={option}
            onEvents={onEvents}
            style={{ width: "100%", height: "100%" }}
            className="bar-chart"
        />
      </div>
  );
};

export default LiveLeaderboard;
