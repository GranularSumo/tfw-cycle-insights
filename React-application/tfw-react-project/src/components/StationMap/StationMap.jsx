import React, { useEffect, useRef, useMemo, useCallback } from "react";
import * as echarts from "echarts";
import mapSVG from "/TfW_map.svg?raw";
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

const StationMap = () => {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const navigate = useNavigate();
  const { stations } = useContext(StationsContext);
  const { stationData } = useOverviewStream();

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

        let colour = "#ffeb3b";
        if (usage > 0.5 && usage < 1) colour = "#ff9800";
        else if (usage >= 1) colour = "#f44336";

        return {
          name: station.name,
          value: [...stationCoords[station.name], usage],
          id: station.id,
          itemStyle: {
            color: colour,
            borderColor: '#000000',
            borderWidth: 1,
          },
        };
      });
  }, []);

  // Initialize chart once
  useEffect(() => {
    if (!chartRef.current || chartInstanceRef.current) return;

    const chart = echarts.init(chartRef.current);
    chartInstanceRef.current = chart;
    echarts.registerMap("tfw-map", { svg: mapSVG });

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
        layoutCenter: ['50%', '50%'],
        layoutSize: '100%',
        zoom: 1.0,
        centre: [415, 415],
        aspectScale: 0.85,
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
            return Math.min(calculated, 45);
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
  }, [navigate]);

  // Update data only when stationsWithUsage changes
  useEffect(() => {
    if (!chartInstanceRef.current || !stationsWithUsage.length) return;

    const seriesData = generateSeriesData(stationsWithUsage);
    
    chartInstanceRef.current.setOption({
      series: [
        {
          data: seriesData,
        },
      ],
    }, false);
  }, [stationsWithUsage, generateSeriesData]);

  return <div style={{ width: "100%", height: "100%" }} ref={chartRef}></div>;
};

export default StationMap;
