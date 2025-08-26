import { useParams } from "react-router";
import React, { useContext, useState, memo } from "react";
import HistoricalUsageChartView from "./HistoricalUsageChartView.jsx";
import "./HistoricalUsageChartToggle.css";
import OverflowFrequencyChart from "../OverflowChart/OverflowFrequencyChart.jsx";
import MaxBicycleCountChart from "../MaxBicycleCountChart/MaxBicycleCountChart.jsx";
import GranularView from "../DrillDownView/GranularView.jsx";
// uses the DateTimeRangeFilter component (developed by 23080036) instead of the original two DatePickers
import DateTimeRangeFilter from "../Filters/DateTimeRangeFilter/dateTimeRangeFilter.jsx";
import { StationsContext } from "../../contexts/StationsContext.js";

function HistoricalUsageChartToggle() {
    const { id } = useParams();
    const stationId = Number(id);
    const { stations } = useContext(StationsContext);
    const station = stations.find((s) => s.id === stationId);

    const [mode, setMode] = useState("avg");
    const granularity = "daily";
    const [drillDownData, setDrillDownData] = useState(null);

    // format to YYYY-MM-DD (like the previous toLocaleDateString('sv-SE'))
    const toYMD = (d) => d?.toLocaleDateString("sv-SE");

    const today = new Date();
    const lastWeek = new Date();
    lastWeek.setDate(today.getDate() - 7);

    const [rangeDraft, setRangeDraft] = useState({
        start: lastWeek,
        end: today,
    });

    const [appliedDates, setAppliedDates] = useState({
        start: toYMD(lastWeek),
        end: toYMD(today),
    });

    const canApply =
        rangeDraft.start && rangeDraft.end && rangeDraft.start <= rangeDraft.end;

    const onApply = () => {
        if (!canApply) return;
        setAppliedDates({
            start: toYMD(rangeDraft.start),
            end: toYMD(rangeDraft.end),
        });
    };

    const handleDateClick = (selectedDate, chartMode) => {
        setDrillDownData({
            date: selectedDate,
            mode: chartMode,
        });
    };

    const closeTheGranularView = () => {
        setDrillDownData(null);
    };

    return (
        <div className="historical-chart-container">
            <h2>{station?.name}</h2>
            <div className="date-filter">
                <DateTimeRangeFilter
                    value={rangeDraft}
                    onChange={(r) => setRangeDraft(r)}
                />

                <button onClick={onApply} disabled={!canApply}>
                    Apply
                </button>

                <div className="metric-switch">
                    <label>
                        <input
                            type="radio"
                            checked={mode === "avg"}
                            onChange={() => setMode("avg")}
                        />
                        Average&nbsp;count
                    </label>
                    <label>
                        <input
                            type="radio"
                            checked={mode === "max"}
                            onChange={() => setMode("max")}
                        />
                        Maximum&nbsp;count
                    </label>
                    <label>
                        <input
                            type="radio"
                            checked={mode === "overflow"}
                            onChange={() => setMode("overflow")}
                        />
                        Overflow count
                    </label>
                </div>
            </div>

            {appliedDates.start &&
                (mode === "avg" ? (
                    <HistoricalUsageChartView
                        stationId={stationId}
                        startDate={appliedDates.start}
                        endDate={appliedDates.end}
                        granularity={granularity}
                        onDateClick={handleDateClick}
                    />
                ) : mode === "max" ? (
                    <MaxBicycleCountChart
                        stationId={stationId}
                        startDate={appliedDates.start}
                        endDate={appliedDates.end}
                        granularity={granularity}
                        onDateClick={handleDateClick}
                    />
                ) : (
                    <OverflowFrequencyChart
                        stationId={stationId}
                        start={appliedDates.start}
                        end={appliedDates.end}
                        granularity={granularity}
                        onDateClick={handleDateClick}
                    />
                ))}

            {drillDownData && (
                <GranularView
                    stationId={stationId}
                    selectedDate={drillDownData.date}
                    mode={drillDownData.mode}
                    onClose={closeTheGranularView}
                />
            )}
        </div>
    );
}

export default memo(HistoricalUsageChartToggle);
