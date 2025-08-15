import React, { useEffect, useRef, useState } from "react";
import * as echarts from "echarts";
import mapSVG from "/TfW_map.svg?raw";
import "./StationMap.css";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { StationsContext } from "../../contexts/StationsContext.js";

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

const StationMap = () => {
  const chartRef = useRef(null);
  const navigate = useNavigate();
  const { stations } = useContext(StationsContext);
  const [stationsWithUsage, setStationsWithUsage] = useState([]);

  useEffect(() => {
    if (!stations.length) return;

    async function addUsageRates() {
      try {
        const enriched = await Promise.all(
          stations.map(async (station) => {
            try {
              const res = await fetch(
                `/api/stations/${station.id}/current-usage`,
              );
              const usage = await res.json();
              return { ...station, usageRate: usage.usageRate };
            } catch {
              return { ...station, usageRate: 0 };
            }
          }),
        );
        setStationsWithUsage(enriched);
      } catch (err) {
        console.error(err);
      }
    }

    addUsageRates();
  }, [stations]);

  useEffect(() => {
    if (!stationsWithUsage.length) return;

    const chart = echarts.init(chartRef.current);
    echarts.registerMap("tfw-map", { svg: mapSVG });

    const seriesData = stationsWithUsage
      .filter((station) => stationCoords[station.name])
      .map((station) => {
        const usage = station.usageRate ?? 0;

        let colour = "#ffeb3b";
        if (usage > 0.75 && usage < 1) colour = "#ff9800";
        else if (usage >= 1) colour = "#f44336";

        return {
          name: station.name,
          value: [...stationCoords[station.name], usage],
          id: station.id,
          itemStyle: {
            color: colour,
            borderColor: '#000000',
            borderWidth: 2,
          },
        };
      });

    chart.setOption({
      tooltip: {
        trigger: "item",
        formatter: (params) => {
          const usageDecimal = params.value[2];
          const usagePercent = Math.round(usageDecimal * 100);
          return `${params.name}: ${usagePercent}% usage rate`;
        },
      },
      geo: {
        map: "tfw-map",
        roam: 'scale',
        left: 1,
        right: 1,
        top: 1,
        bottom: 1,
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
            const calculated = params[2] * 23 + 13;
            return Math.min(calculated, 45); // Cap at 45 pixels
          },
          data: seriesData,
        },
      ],
    });

    chart.on("click", (params) => {
      const station = seriesData.find((s) => s.name === params.name);
      if (station?.id) {
        navigate(`/stations/${station.id}`);
      }
    });

    // Add pan constraints based on zoom level
    chart.on('georoam', function () {
      const option = chart.getOption();
      const currentZoom = option.geo[0].zoom || 1.0;
      const currentCenter = option.geo[0].center || [415, 415];
      
      if (currentZoom <= 1.0) {
        // At default zoom or below, reset to center and prevent panning
        chart.setOption({
          geo: {
            center: [415, 415],
            zoom: Math.max(currentZoom, 1.0), // Ensure zoom doesn't go below 1.0
            roam: 'scale' // Only allow scaling when at minimum zoom
          }
        }, false);
      } else {
        // When zoomed in, allow panning but constrain to map boundaries
        // Map SVG bounds are roughly 0-830 for both X and Y
        const mapSize = 830;
        const centerX = currentCenter[0];
        const centerY = currentCenter[1];
        
        // Calculate visible area based on zoom - higher zoom means smaller visible area
        const visibleArea = mapSize / currentZoom;
        const halfVisible = visibleArea / 2;
        
        // Constrain center so that the visible area doesn't go outside map bounds
        const minCenter = halfVisible;
        const maxCenter = mapSize - halfVisible;
        
        const constrainedX = Math.max(minCenter, Math.min(maxCenter, centerX));
        const constrainedY = Math.max(minCenter, Math.min(maxCenter, centerY));
        
        // Only update if position changed (to avoid infinite loops)
        if (Math.abs(constrainedX - centerX) > 1 || Math.abs(constrainedY - centerY) > 1) {
          chart.setOption({
            geo: {
              center: [constrainedX, constrainedY],
              zoom: currentZoom,
              roam: true // Allow both panning and scaling when zoomed in
            }
          }, false);
        } else {
          // Just ensure roam is enabled without changing position
          chart.setOption({
            geo: {
              roam: true
            }
          }, false);
        }
      }
    });

    return () => chart.dispose();
  }, [navigate, stationsWithUsage]);

  return <div style={{ width: "100%", height: "100%" }} ref={chartRef}></div>;
};

export default StationMap;
