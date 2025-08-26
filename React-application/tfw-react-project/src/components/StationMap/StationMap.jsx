import React, { useEffect, useRef, useMemo, useCallback } from "react";
import * as echarts from "echarts";
import mapSVG from "/TfW_map_without_keys.svg?raw";
import "./StationMap.css";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { StationsContext } from "../../contexts/StationsContext.js";
import { useOverviewStream } from "../../hooks/useOverviewStream.jsx";

const stationCoords = {
  "Cardiff Central": [475, 718],
  Newport: [560, 718],
  Swansea: [294, 682],
  Chester: [567, 133],
  "Wrexham General": [513, 240],
  Llandudno: [350, 70],
  Ruabon: [520, 274],
  Shrewsbury: [577, 353],
  "Craven Arms": [563, 390],
  Newtown: [483, 353],
  Llandrindod: [425, 445],
  "Severn Tunnel Junction": [604, 716],
  Abercynon: [399, 612],
  "Ton Pentre": [345, 582],
  Carmathen: [219, 597],
  Tenby: [148, 647],
  Pontarddulais: [270, 620],
};

const StationMap = ({ hoveredUsageRange }) => {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const navigate = useNavigate();
  const { stations } = useContext(StationsContext);
  const { stationData } = useOverviewStream();
  const [hoveredStationId, setHoveredStationId] = React.useState(null);

  const stationsWithUsage = useMemo(() => {
    if (!stations.length || !stationData.size) return [];

    return stations.map((station) => {
      const data = stationData.get(station.id);
      return {
        ...station,
        usageRate: data?.usageRate ?? 0
      };
    });
  }, [stations, stationData]);

  const generateSeriesData = useCallback((stationsData) => {
    return stationsData
      .filter((station) => stationCoords[station.name])
      .map((station) => {
        const usage = station.usageRate ?? 0;

        let colour = "#ffe561";
        let usageCategory = 'low';
        if (usage >= 1) {
          colour = "#ef5350";
          usageCategory = 'over';
        } else if (usage >= 0.5) {
          colour = "#ffa726";
          usageCategory = 'high';
        }

        // Determine if this station should be highlighted or dimmed
        const isInHoveredRange = !hoveredUsageRange || usageCategory === hoveredUsageRange;
        const isIndividualHovered = station.id === hoveredStationId;
        const opacity = hoveredUsageRange ? (isInHoveredRange ? 1.0 : 0.3) : 1.0;
        const borderWidth = (hoveredUsageRange && isInHoveredRange) || isIndividualHovered ? 2 : 1;

        return {
          name: station.name,
          value: [...stationCoords[station.name], usage, ((hoveredUsageRange && isInHoveredRange) || isIndividualHovered) ? 1 : 0],
          id: station.id,
          itemStyle: {
            color: colour,
            opacity: opacity,
            borderColor: '#000000',
            borderWidth: borderWidth,
          },
        };
      });
  }, [hoveredUsageRange, hoveredStationId]);

  // Initialize chart once
  useEffect(() => {
    if (!chartRef.current || chartInstanceRef.current) return;

    const chart = echarts.init(chartRef.current);
    chartInstanceRef.current = chart;
    echarts.registerMap("tfw-map", { svg: mapSVG });

    chart.setOption({
      tooltip: {
        trigger: "item",
        appendToBody: true,
        formatter: (params) => {
          const stationName = params.name;
          const station = stationsWithUsage.find(s => s.name === stationName);
          if (!station) return `${stationName}: No data available`;
          
          const data = stationData.get(station.id);
          if (!data) return `${stationName}: No live data available`;
          
          const usagePercent = Math.round((data.usageRate || 0) * 100);
          const occupied = data.currentCount || 0;
          const capacity = data.capacity || 0;
          const available = Math.max(0, capacity - occupied);
          
          return `
            <div style="padding: 8px;">
              <strong>${stationName}</strong><br/>
              <div style="margin-top: 6px;">
                <div style="color: #666;">Usage Rate: <strong style="color: ${usagePercent >= 100 ? '#ef5350' : usagePercent >= 50 ? '#ffa726' : '#7ec850'}">${usagePercent}%</strong></div>
                <div style="color: #666; margin-top: 2px;">Available: <strong style="color: #7ec850">${available}</strong></div>
                <div style="color: #666; margin-top: 2px;">Occupied: <strong style="color: #ef5350">${occupied}</strong></div>
                <div style="color: #666; margin-top: 2px;">Total Capacity: <strong>${capacity}</strong></div>
              </div>
            </div>
          `;
        },
      },
      geo: {
        map: "tfw-map",
        roam: 'scale',
        layoutCenter: ['37%', '50%'],
        layoutSize: '105%',
        aspectScale: 1,
        zoom: 1.0,
        centre: [415, 415],
        scaleLimit: {
          min: 1.0,
          max: 3.0,
        },
        silent: true,
      },
      series: [
        {
          type: "effectScatter",
          coordinateSystem: "geo",
          geoIndex: 0,
          symbolSize: function (params) {
            const calculated = params[2] * 23 + 10;
            const baseSize = Math.min(calculated, 45);
            // Check if this station is highlighted (params[3] indicates if it's in hovered range)
            const isHighlighted = params[3] === 1;
            return isHighlighted ? baseSize + 8 : baseSize;
          },
          emphasis: {
            scale: false,
            itemStyle: {
              borderWidth: 2
            }
          },
          data: [],
        },
      ],
    });

    const handleClick = (params) => {
      const option = chart.getOption();
      const seriesData = option.series[0].data;
      const station = seriesData.find((s) => s.name === params.name);
      if (station?.id) {
        navigate(`/stations/${station.id}`);
      }
    };

    chart.on("click", handleClick);
    
    // Add hover event handlers
    const handleMouseOver = (params) => {
      if (params.data && params.data.id) {
        setHoveredStationId(params.data.id);
      }
    };
    
    const handleMouseOut = () => {
      setHoveredStationId(null);
    };
    
    chart.on("mouseover", handleMouseOver);
    chart.on("mouseout", handleMouseOut);

    // Add pan constraints based on zoom level
    chart.on('georoam', function () {
      const option = chart.getOption();
      const currentZoom = option.geo[0].zoom || 1.0;
      const currentCenter = option.geo[0].center || [415, 415];
      
      if (currentZoom <= 1.0) {
        chart.setOption({
          geo: {
            center: [415, 415],
            zoom: Math.max(currentZoom, 1.0),
            roam: 'scale'
          }
        }, false);
      } else {
        const mapSize = 830;
        const centerX = currentCenter[0];
        const centerY = currentCenter[1];
        
        const visibleArea = mapSize / currentZoom;
        const halfVisible = visibleArea / 2;
        
        const minCenter = halfVisible;
        const maxCenter = mapSize - halfVisible;
        
        const constrainedX = Math.max(minCenter, Math.min(maxCenter, centerX));
        const constrainedY = Math.max(minCenter, Math.min(maxCenter, centerY));
        
        if (Math.abs(constrainedX - centerX) > 1 || Math.abs(constrainedY - centerY) > 1) {
          chart.setOption({
            geo: {
              center: [constrainedX, constrainedY],
              zoom: currentZoom,
              roam: true
            }
          }, false);
        } else {
          chart.setOption({
            geo: {
              roam: true
            }
          }, false);
        }
      }
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.dispose();
        chartInstanceRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // Update data only when stationsWithUsage changes
  useEffect(() => {
    if (!chartInstanceRef.current || !stationsWithUsage.length) return;

    const seriesData = generateSeriesData(stationsWithUsage);
    
    chartInstanceRef.current.setOption({
      series: [
        {
          data: seriesData,
          symbolSize: function (params) {
            const calculated = params[2] * 23 + 10;
            const baseSize = Math.min(calculated, 45);
            // Check if this station is highlighted (params[3] indicates if it's in hovered range)
            const isHighlighted = params[3] === 1;
            return isHighlighted ? baseSize + 8 : baseSize;
          },
          emphasis: {
            scale: false,
            itemStyle: {
              borderWidth: 2
            }
          },
        },
      ],
    }, false);
  }, [stationsWithUsage, generateSeriesData, hoveredUsageRange, hoveredStationId]);

  return <div style={{ width: "100%", height: "100%" }} ref={chartRef}></div>;
};

export default StationMap;
