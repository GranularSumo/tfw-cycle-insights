import React, { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import mapSVG from '/TfW_map.svg?raw';
import './StationMap.css';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import {StationsContext} from '../../contexts/StationsContext.js';

const stationCoords = {
    'Cardiff Central': [475, 718],
    'Newport': [560, 718],
    'Swansea': [294, 682],
    'Chester': [567, 133],
    'Wrexham General': [513, 240],
    'Llandudno': [350, 70],
    'Ruabon': [520, 274],
    'Shrewsbury': [577, 353],
    'Craven Arms': [563, 390],
    'Newtown': [483, 353],
    'Llandrindod': [425, 445],
    'Severn Tunnel Junction': [604, 716],
    'Abercynon': [399, 612],
    'Ton Pentre': [345, 582],
    'Carmathen': [219, 597],
    'Tenby': [148, 647],
    'Pontarddulais': [270, 620],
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
                            const res = await fetch(`/api/stations/${station.id}/current-usage`);
                            const usage = await res.json();
                            return { ...station, usageRate: usage.usageRate };
                        } catch {
                            return { ...station, usageRate: 0 };
                        }
                    })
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
        echarts.registerMap('tfw-map', { svg: mapSVG });

        const seriesData = stationsWithUsage
            .filter(station => stationCoords[station.name])
            .map(station => {
                const usage = station.usageRate ?? 0;

                let colour = '#ffeb3b';
                if (usage > 0.75 && usage < 1)
                    colour = '#ff9800';
                else if (usage >= 1)
                    colour = '#f44336';

                return {
                    name: station.name,
                    value: [...stationCoords[station.name], usage],
                    id: station.id,
                    itemStyle: {
                        color: colour
                    }
                };
            });

        chart.setOption({
            tooltip: {
                trigger: 'item',
                formatter: (params) => {
                    const usageDecimal = params.value[2];
                    const usagePercent = Math.round(usageDecimal * 100);
                    return `${params.name}: ${usagePercent}% usage rate`;
                }
            },
            geo: {
                map: 'tfw-map',
                roam: true,
                zoom: 1.2,
                centre: [415, 415],
                scaleLimit: {
                    min: 0.8,
                    max: 2.5
                },
                silent: true
            },
            series: [
                {
                    type: 'effectScatter',
                    coordinateSystem: 'geo',
                    geoIndex: 0,
                    symbolSize: function (params) {
                        return (params[2] * 15) + 7;
                    },
                    data: seriesData
                }
            ]
        });

        chart.on('click', (params) => {
            const station = seriesData.find(s => s.name === params.name);
            if (station?.id) {
                navigate(`/stations/${station.id}`);
            }
        });

        return () => chart.dispose();
    }, [navigate, stationsWithUsage]);

    return (
        <div style={{ width: '100vh', height: '100vh' }} ref={chartRef}></div>
    );
};

export default StationMap;
