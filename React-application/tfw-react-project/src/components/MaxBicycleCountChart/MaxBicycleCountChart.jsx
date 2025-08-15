import {useEffect, useState} from "react";
import ReactECharts from "echarts-for-react";
import {ENDPOINTS} from "../../api";
import "./MaxBicycleCountChart.css";

export default function MaxBicycleCountChart({
                                                 stationId,
                                                 startDate,
                                                 endDate,
                                             }) {
    const [rawData, setRawData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!stationId) return;
        const params = new URLSearchParams();
        if (startDate) params.append("start", startDate);
        if (endDate) params.append("end", endDate);
        const url = params.toString()
            ? `${ENDPOINTS.MAX_COUNTS(stationId)}?${params}`
            : ENDPOINTS.MAX_COUNTS(stationId);
        setLoading(true);
        setError(null);

        fetch(url)
            .then((res) => {
                if (!res.ok) throw new Error(res.statusText);
                return res.json();
            })
            .then((json) => {
                setRawData(json);
                setLoading(false);
            })
            .catch((err) => {
                setError(err.message);
                setLoading(false);
            });
    }, [stationId, startDate, endDate]);

    if (loading) return <div>Loading max counts chart...</div>;
    if (error) return <div>Error: {error}</div>;

    const labels = Object.keys(rawData);
    const seriesData = Object.values(rawData);

    // This gets displayed when no data is available, instead of an empty graph.
    if (labels.length === 0) {
        return <div>No data available for the selected date range.</div>;
    }

    const option = {
        title: {text: "Maximum Bicycle Counts per Day", left: "center"},
        tooltip: {
            trigger: "axis",
            formatter: function (params) {
                const date = params[0].name;
                const maxCount = params[0].value;
                return `${date}<br/>Max Count: ${maxCount}`;
            }
        },
        xAxis: {
            type: "category",
            data: labels,
            name: "Date",
            axisLabel: {rotate: 45},
        },
        yAxis: {type: "value", name: "Maximum Count"},
        series: [{
            name: "Max Count",
            type: "line",
            data: seriesData,
            lineStyle: {color: "#e74c3c"},
            itemStyle: {color: "#e74c3c"},
            symbol: "circle",
            symbolSize: 6
        }],
        grid: {
            left: "3%",
            right: "4%",
            bottom: "20%",
            containLabel: true
        }
    };

    return (
        <div className="max-bicycle-count-chart">
            <ReactECharts option={option} style={{width: "100%", height: "100%"}}/>
        </div>
    );
}