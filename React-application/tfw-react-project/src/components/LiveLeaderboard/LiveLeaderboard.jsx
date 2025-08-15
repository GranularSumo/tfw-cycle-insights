import React, { useContext, useEffect, useState, useMemo } from "react";
import { StationsContext } from "../../contexts/StationsContext";
import ReactECharts from "echarts-for-react";
import { useNavigate } from "react-router-dom";
import "./LiveLeaderboard.css";

const LiveLeaderboard = () => {
  const { stations } = useContext(StationsContext);
  const [topStations, setTopStations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!stations.length) return;

    async function fetchUsageRates() {
      try {
        const enrichedStations = await Promise.all(
          stations.map(async (station) => {
            try {
              const res = await fetch(
                `/api/stations/${station.id}/current-usage`,
              );
              const usage = await res.json();
              return { ...station, usageRate: usage.usageRate };
            } catch (err) {
              console.error(`Error fetching usage for ${station.name}:`, err);
              return { ...station, usageRate: 0 };
            }
          }),
        );

        const topFive = enrichedStations
          .filter((s) => typeof s.usageRate === "number")
          .sort((a, b) => b.usageRate - a.usageRate)
          .slice(0, 5);

        setTopStations(topFive);
      } catch (err) {
        console.error("Error fetching station usage rates:", err);
      }
    }

    fetchUsageRates();
  }, [stations]);

  const chartOption = useMemo(() => {
    if (!topStations.length) {
      return {
        title: {
          text: "Loading Top 5 Stations...",
          left: "center",
        },
      };
    }

    const data = [...topStations];

    return {
      title: {
        text: "Top 5 Stations by Usage",
        left: "center",
      },
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow",
        },
        formatter: "{b}: {c}%",
      },
      xAxis: {
        type: "category",
        data: data.map((station) => station.name),
        axisLabel: {
          fontsize: 10,
          formatter: function (value) {
            return value.replace(/ /g, "\n");
          },
        },
      },
      yAxis: {
        type: "value",
        axisLabel: {
          formatter: "{value}%",
        },
        max: 120,
      },
      series: [
        {
          data: data.map((s) => Math.round(s.usageRate * 100)),
          type: "bar",
          itemStyle: {
            color: (params) => {
              if (params.value > 100) return "#ff0000";
              if (params.value >= 75) return "#ff9800";
              return "#ffeb3b";
            },
          },
          barWidth: "30%",
        },
      ],
    };
  }, [topStations]);

  const handleChartClick = (params) => {
    const station = topStations.find((s) => s.name === params.name);
    if (station?.id) {
      navigate(`/stations/${station.id}`);
    }
  };

  const chartEvents = {
    click: handleChartClick,
  };

  return (
    <div className="leaderboard">
      <ReactECharts
        option={chartOption}
        onEvents={chartEvents}
        style={{ width: "100%", height: "100%" }}
        className="bar-chart"
      />
    </div>
  );
};

export default LiveLeaderboard;
