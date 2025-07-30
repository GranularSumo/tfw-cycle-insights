import React, {useContext, useEffect, useRef, useState} from 'react';
import { StationsContext } from '../../contexts/StationsContext';
import * as echarts from 'echarts';
import { useNavigate } from 'react-router-dom';

const LiveLeaderboard = () => {
    const { stations } = useContext(StationsContext);
    const [topStations, setTopStations] = useState([]);
    const chartRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!stations.length) return;

        async function fetchUsageRates() {
            try {
                const enrichedStations = await Promise.all(
                    stations.map(async (station) => {
                        try {
                            const res = await fetch(`/api/stations/${station.id}/current-usage`);
                            const usage = await res.json();
                            return { ...station, usageRate: usage.usageRate };
                        } catch (err) {
                            console.error(`Error fetching usage for ${station.name}:`, err);
                            return { ...station, usageRate: 0 };
                        }
                    })
                );

                const topFive = enrichedStations
                    .filter(s => typeof s.usageRate === 'number')
                    .sort((a, b) => b.usageRate - a.usageRate)
                    .slice(0, 5);

                setTopStations(topFive);
            } catch (err) {
                console.error("Error fetching station usage rates:", err);
            }
        }

        fetchUsageRates();
    }, [stations]);

    useEffect(() => {
        if (!topStations.length) return;

        const chart = echarts.init(chartRef.current);
        const data = [...topStations]

        chart.setOption({
            title: {
                text: 'Top 5 Stations by Usage',
                left: 'center',
            },
            tooltip: {
                trigger: 'axis',
                axisPointer: {
                    type: 'shadow',
                },
                formatter: '{b}: {c}%',
            },
            xAxis: {
                type: 'value',
                axisLabel: {
                    formatter: '{value}%',
                },
                max: 120
            },
            yAxis: {
                type: 'category',
                data: data.map(station => station.name),
                inverse: true,
                axisLabel: {
                    fontsize: 10,
                    formatter: function(value) {
                        return value.replace(/ /g, '\n');
                    }
                }
            },
            series: [
                {data: data.map(s => Math.round(s.usageRate * 100)),
                    type: 'bar',
                    itemStyle: {
                        color: '#ff5722'
                    },
                    barWidth: '50%',
                }
            ]
        });

        chart.on('click', (params) => {
            const station = data.find(s => s.name === params.name);
            if (station?.id) {
                navigate(`/stations/${station.id}`);
            }
        });

        return () => {
            chart.dispose();
        };
    }, [topStations]);

    return (
        <div className="leaderboard" style={{ width: '100vh', height: '400px' }}>
            <div ref={chartRef} style={{ width: '100vh', height: '100%' }} />
        </div>
    );
};

export default LiveLeaderboard;
