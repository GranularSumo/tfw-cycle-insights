import { useParams } from "react-router";
import { useState } from "react";
import HistoricalUsageChartView from "./HistoricalUsageChartView.jsx";
import "./HistoricalUsageChartToggle.css";
import OverflowFrequencyChart from "../OverflowChart/OverflowFrequencyChart.jsx";
import MaxBicycleCountChart from "../MaxBicycleCountChart/MaxBicycleCountChart.jsx";
import GranularView from "../DrillDownView/GranularView.jsx";
// uses the DateTimeRangeFilter component (developed by 23080036) instead of the original two DatePickers
import DateTimeRangeFilter from "../Filters/DateTimeRangeFilter/dateTimeRangeFilter.jsx";

export default function HistoricalUsageChartToggle() {
  const { id } = useParams();
  const stationId = Number(id);
  const [showHistorical, setShowHistorical] = useState(false);
  const [mode, setMode] = useState("avg");
  const granularity = "daily";
  const [rangeDraft, setRangeDraft] = useState({ start: null, end: null });
  const [appliedDates, setAppliedDates] = useState({ start: "", end: "" });
  const [drillDownData, setDrillDownData] = useState(null);
  // format to YYYY-MM-DD (like the previous toLocaleDateString('sv-SE'))
  const toYMD = (d) => d?.toLocaleDateString("sv-SE");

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
    <div id="station-toggle-button">
      <button
        className="toggle-btn"
        onClick={() => {
          setShowHistorical((sh) => !sh);
          if (showHistorical) setAppliedDates({ start: "", end: "" });
        }}
      >
        {showHistorical ? "Hide" : "Show"} Historical View
      </button>

      {showHistorical && (
        <div className="historical-chart-container">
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
                Avg&nbsp;count
              </label>
              <label>
                <input
                  type="radio"
                  checked={mode === "max"}
                  onChange={() => setMode("max")}
                />
                Max&nbsp;count
              </label>
              <label>
                <input
                  type="radio"
                  checked={mode === "overflow"}
                  onChange={() => setMode("overflow")}
                />
                Overflows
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
        </div>
      )}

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
