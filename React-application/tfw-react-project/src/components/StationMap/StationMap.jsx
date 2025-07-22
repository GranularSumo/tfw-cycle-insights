import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import mapSVG from '/TfW_map.svg?raw';

const StationMap = () => {
    const chartRef = useRef(null);

    useEffect(() => {
        const chart = echarts.init(chartRef.current);

        echarts.registerMap('tfw-map', { svg: mapSVG });

        const option = {
            tooltip: {
                trigger: 'item',
                formatter: (params) => {
                    return `${params.name}: ${params.value[2]}% usage rate`;
                }
            },
            geo: {
                map: 'tfw-map',
                roam: true,
                silent: true
            },
            series: [
                {
                    type: 'effectScatter',
                    coordinateSystem: 'geo',
                    geoIndex: 0,
                    symbolSize: function (params) {
                        return (params[2] / 100) * 15 + 5; },
                    itemStyle: {
                        color: '#ff5722'
                    },
                    data: [
                        { name: 'Cardiff Central', value: [475, 718, 80] },
                        { name: 'Newport', value: [560, 718, 10] },
                        { name: 'Swansea', value: [294, 682, 30] },
                        { name: 'Chester', value: [567, 133, 10] },
                        { name: 'Wrexham General', value: [513, 240, 10] },
                        { name: 'Llandudno', value: [350, 70, 10] },
                        { name: 'Ruabon', value: [520, 274, 10] },
                        { name: 'Shrewsbury', value: [577, 353, 10] },
                        { name: 'Craven Arms', value: [563, 390, 10] },
                        { name: 'Newtown', value: [483, 353, 10] },
                        { name: 'Llandrindod', value: [425, 445, 10] },
                        { name: 'Severn Tunnel Junction', value: [604, 716, 10] },
                        { name: 'Abercynon', value: [399, 612, 10] },
                        { name: 'Ton Pentre', value: [345, 582, 10] },
                        { name: 'Carmathen', value: [219, 597, 10] },
                        { name: 'Tenby', value: [148, 647, 10] },
                        { name: 'Pontarddulais', value: [270, 620, 10] },
                    ]
                }
            ]
        };

        chart.setOption(option);

        return () => chart.dispose();
    }, []);

    return (
        <div style={{ width: '100vh', height: '100vh' }} ref={chartRef}></div>
    );
};

export default StationMap;
