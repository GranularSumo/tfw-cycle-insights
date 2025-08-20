import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";
import "./DonutChart.css";

export default function DonutChart({ 
  data, 
  centerText, 
  tooltipFormatter = "{b}: {c} ({d}%)",
  height = "250px",
  showLabels = true
}) {
  const chartOption = useMemo(() => {
    return {
      tooltip: {
        trigger: "item",
        formatter: tooltipFormatter,
        appendToBody: true,
      },
      graphic: centerText ? {
        type: 'text',
        left: 'center',
        top: 'center',
        style: {
          text: centerText,
          fontSize: 20,
          fontWeight: 'bold',
          fill: '#000',
        }
      } : undefined,
      series: [
        {
          name: "Chart",
          type: "pie",
          center: ["50%", "50%"],
          radius: ["40%", "70%"],
          avoidLabelOverlap: false,
          label: {
            show: showLabels,
            position: 'outside',
            formatter: '{c}',
            fontWeight: 'bold',
          },
          labelLine: {
            show: showLabels,
          },
          data: data.map(item => ({
            value: item.value,
            name: item.name,
            stations: item.stations, // Pass through custom data for tooltips
            itemStyle: {
              color: item.color,
              borderColor: "#000",
              borderWidth: 1,
              shadowColor: 'rgba(0, 0, 0, 0.2)',
              shadowBlur: 8,
              shadowOffsetX: 4,
              shadowOffsetY: 4
            }
          })),
        },
      ],
    };
  }, [data, centerText, tooltipFormatter, showLabels]);

  return (
    <div className="donut-chart">
      <ReactECharts
        option={chartOption}
        style={{ width: "100%", height }}
      />
    </div>
  );
}