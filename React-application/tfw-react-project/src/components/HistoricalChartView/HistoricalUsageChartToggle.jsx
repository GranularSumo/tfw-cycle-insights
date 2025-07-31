import {useParams} from 'react-router';
import {useState} from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import HistoricalUsageChartView from './HistoricalUsageChartView.jsx';
import './HistoricalUsageChartToggle.css';
import OverflowFrequencyChart from "../OverflowChart/OverflowFrequencyChart.jsx";

export default function HistoricalUsageChartToggle() {
    const {id} = useParams();
    const stationId = Number(id);

    // Toggle whether to show the date-picker UI
    const [showHistorical, setShowHistorical] = useState(false);
    const [mode, setMode] = useState('avg');

    // Date objects for the pickers
    const [startDateObj, setStartDateObj] = useState(null);
    const [endDateObj, setEndDateObj] = useState(null);

    // Applies ISO strings (YYYY-MM-DD) for the chart fetch
    const [appliedDates, setAppliedDates] = useState({start: '', end: ''});

    // Converts JS Date → "YYYY-MM-DD"
    const toISODate = date => date.toLocaleDateString('sv-SE');

    const onApply = () => {
        setAppliedDates({
            start: toISODate(startDateObj),
            end: toISODate(endDateObj),
        });
    };

    const canApply =
        startDateObj &&
        endDateObj &&
        startDateObj <= endDateObj;

    return (
        <div id="station-toggle-button">
            <button
                className="toggle-btn"
                onClick={() => {
                    setShowHistorical(sh => !sh);
                    if (showHistorical) setAppliedDates({start: '', end: ''});
                }}
            >
                {showHistorical ? 'Hide' : 'Show'} Historical View
            </button>

            {showHistorical && (
                <div className="historical-chart-container">

                    <div className="date-filter">
                        <div>
                            <label>From:</label>
                            <DatePicker
                                selected={startDateObj}
                                onChange={setStartDateObj}
                                dateFormat="yyyy-MM-dd"
                                selectsStart
                                startDate={startDateObj}
                                endDate={endDateObj}
                                maxDate={new Date()}
                                placeholderText="Start date"
                                isClearable
                                showMonthYearDropdown
                            />
                        </div>

                        <div>
                            <label>To:</label>
                            <DatePicker
                                selected={endDateObj}
                                onChange={setEndDateObj}
                                dateFormat="yyyy-MM-dd"
                                selectsEnd
                                startDate={startDateObj}
                                endDate={endDateObj}
                                minDate={startDateObj}
                                maxDate={new Date()}
                                placeholderText="End date"
                                isClearable
                                showMonthYearDropdown
                            />
                        </div>
                        <button onClick={onApply} disabled={!canApply}>
                            Apply
                        </button>

                        <div className="metric-switch">
                            <label>
                                <input
                                    type="radio"
                                    checked={mode === 'avg'}
                                    onChange={() => setMode('avg')}
                                />
                                Avg&nbsp;count
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    checked={mode === 'overflow'}
                                    onChange={() => setMode('overflow')}
                                />
                                Overflows
                            </label>
                        </div>
                    </div>

                    {appliedDates.start && (
                        mode === 'avg' ? (
                            <HistoricalUsageChartView
                                stationId={stationId}
                                startDate={appliedDates.start}
                                endDate={appliedDates.end}
                            />
                        ) : (
                            <OverflowFrequencyChart
                                stationId={stationId}
                                start={appliedDates.start}
                                end={appliedDates.end}
                            />
                        )
                    )}
                </div>
            )}
        </div>
    );
}