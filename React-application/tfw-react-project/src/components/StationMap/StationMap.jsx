import React, {useEffect, useRef, useState} from 'react';
import * as echarts from 'echarts';
import mapSVG from '/TfW_map.svg?raw';
import './StationMap.css'
import { useNavigate } from 'react-router-dom';

const stationCoords = {
    'Cardiff Central': [475, 718],
    'Newport': [560, 718] ,
    'Swansea': [294, 682] ,
    'Chester': [567, 133] ,
    'Wrexham General': [513, 240] ,
    'Llandudno': [350, 70] ,
    'Ruabon': [520, 274] ,
    'Shrewsbury': [577, 353] ,
    'Craven Arms': [563, 390] ,
    'Newtown': [483, 353] ,
    'Llandrindod': [425, 445] ,
    'Severn Tunnel Junction': [604, 716] ,
    'Abercynon': [399, 612] ,
    'Ton Pentre': [345, 582] ,
    'Carmathen': [219, 597] ,
    'Tenby': [148, 647] ,
    'Pontarddulais': [270, 620]
}

const StationMap = () => {
    const chartRef = useRef(null);
    const [stations, setStations] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetch('http://localhost:8080/api/stations')
        .then(res => res.json())
        .then(data => {setStations(data)})
            .catch(err => console.log(err));
    }, []);

    useEffect(() => {
        if (!stations.length) return;

        const chart = echarts.init(chartRef.current);
        echarts.registerMap('tfw-map', { svg: mapSVG });

        const seriesData = stations
            .filter(station => stationCoords[station.name])
            .map(station => ({
                name: station.name,
                value: [...stationCoords[station.name], station.capacity],
                id: station.id
            }));

        chart.setOption({
            tooltip: {
                trigger: 'item',
                formatter: (params) => {
                    return `${params.name}: ${params.value[2]} spaces`;
                }
            },
            geo: {
                map: 'tfw-map',
                roam: true,
                zoom: 1.2,
                centre: [415,415],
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
                        return (params[2] / 10) + 6; },
                    itemStyle: {
                        color: '#ff5722'
                    },
                    data: seriesData
                }
            ]
        });
        chart.on('click', (params) => {
            const station = seriesData.find(s => s.name === params.name);
            if (station?.id) {
                navigate(`/stations/${station.id}`); // ✅ Correct usage
            }
        });

        return () => chart.dispose();
    }, [stations]);

    return (
        <div style={{ width: '100vh', height: '100vh' }} ref={chartRef}></div>
    );
};

export default StationMap;
