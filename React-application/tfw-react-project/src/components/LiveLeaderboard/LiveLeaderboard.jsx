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
      title: { text: "Top 5 Stations by Usage", left: "center" },
      grid: { top: 60, bottom: 30, left: 150, right: 100 },
      tooltip: {
        trigger: "item",
        formatter: (params) => `${params.data.name}: ${params.data.value}%` },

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
  }, [topFiveStations]);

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
