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
                        { name: 'Swansea', value: [294, 682, 30] }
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
