import {useEffect, useState} from "react";
import ReactECharts from "echarts-for-react";
import {ENDPOINTS} from "../../api";
import "./GranularView.css";

export default function GranularView({
                                         stationId,
                                         selectedDate,
                                         mode,
                                         onClose
                                     }) {
    const [hourlyData, setHourlyData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!stationId || !selectedDate) return;

        const params = new URLSearchParams();
        params.append("start", selectedDate);
        params.append("end", selectedDate);
        params.append("granularity", "hourly");

        const endpoint = mode === "max"
            ? `${ENDPOINTS.MAX_COUNTS(stationId)}?${params}`
            : mode === "overflow"
                ? `${ENDPOINTS.OVERFLOW_FREQUENCY(stationId)}?${params}`
                : `${ENDPOINTS.HISTORICAL_DATA(stationId)}?${params}`;

        setLoading(true);
        setError(null);

        fetch(endpoint)
            .then((res) => {
                if (!res.ok) throw new Error(res.statusText);
                return res.json();
            })
            .then((json) => {
                setHourlyData(json);
                setLoading(false);
            })
            .catch((err) => {
                setError(err.message);
                setLoading(false);
            });
    }, [stationId, selectedDate, mode]);

    if (loading) return <div className="drill-down-loading">Loading hourly data...</div>;
    if (error) return <div className="drill-down-error">Error: {error}</div>;

    const labels = Object.keys(hourlyData);
    const seriesData = Object.values(hourlyData);

    if (labels.length === 0) {
        return (
            <div className="drill-down-container">
                <div className="drill-down-header">
                    <h3>Hourly Data for {selectedDate}</h3>
                    <button onClick={onClose} className="close-btn">×</button>
                </div>
                <div>No hourly data available for {selectedDate}.</div>
            </div>
        );
    }

    const chartTitle = mode === "max"
        ? `Hourly Maximum Counts - ${selectedDate}`
        : mode === "overflow"
            ? `Hourly Overflow Frequency - ${selectedDate}`
            : `Hourly Average Counts - ${selectedDate}`;

    const yAxisLabel = mode === "max"
        ? "Maximum Count"
        : mode === "overflow"
            ? "Times over 100%"
            : "Average Count";

    const option = {
        title: {text: chartTitle, left: "center"},
        tooltip: {trigger: "axis"},
        xAxis: {
            type: "category",
            data: labels,
            name: "Hour",
            axisLabel: {rotate: 0},
        },
        yAxis: {type: "value", name: yAxisLabel},
        series: [{
            name: mode === "max" ? "Max Count" : mode === "overflow" ? "Overflows" : "Avg Count",
            type: mode === "max" ? "line" : "bar",
            data: seriesData,
            ...(mode === "max" ? {
                lineStyle: {color: "#e74c3c"},
                itemStyle: {color: "#e74c3c"},
                symbol: "circle",
                symbolSize: 6,
            } : mode === "overflow" ? {
                barMaxWidth: 40,
                itemStyle: {color: "#e51313"},
            } : {
                barMaxWidth: 40,
            })
        }],
    };

    return (
        <div className="drill-down-container">
            <div className="drill-down-header">
                <h3>Hourly Data for {selectedDate}</h3>
                <button onClick={onClose} className="close-btn">×</button>
            </div>
            <div className="drill-down-chart">
                <ReactECharts option={option} style={{width: "100%", height: "400px"}}/>
            </div>
        </div>
    );
}