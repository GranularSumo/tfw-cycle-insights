import {useParams} from 'react-router';
import {useState} from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import HistoricalUsageChartView from './HistoricalUsageChartView.jsx';
import './HistoricalUsageChartToggle.css';

export default function HistoricalUsageChartToggle() {
    const {id} = useParams();
    const stationId = Number(id);

    // Toggle whether to show the date-picker UI
    const [showHistorical, setShowHistorical] = useState(false);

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
        <div id='station-toggle-button'>
            <button
                onClick={() => {
                    setShowHistorical(sh => !sh);
                    // Resets the previously applied dates when toggling off
                    if (showHistorical) setAppliedDates({start: '', end: ''});
                }}
                className='toggle-btn'
            >
                {showHistorical ? 'Hide' : 'Show'} Historical View
            </button>

            {showHistorical && (
                <div className='historical-chart-container'>
                    <div className="date-filter">
                        <div>
                            <label>From:</label>
                            <DatePicker
                                selected={startDateObj}
                                onChange={date => setStartDateObj(date)}
                                dateFormat="yyyy-MM-dd"
                                selectsStart
                                startDate={startDateObj}
                                endDate={endDateObj}
                                placeholderText="Start date"
                                maxDate={new Date()}
                                isClearable
                                showMonthYearDropdown/>
                        </div>

                        <div>
                            <label>To:</label>
                            <DatePicker
                                selected={endDateObj}
                                onChange={date => setEndDateObj(date)}
                                dateFormat="yyyy-MM-dd"
                                selectsEnd
                                startDate={startDateObj}
                                endDate={endDateObj}
                                placeholderText="End date"
                                minDate={startDateObj}
                                maxDate={new Date()}
                                isClearable
                                showMonthYearDropdown/>
                        </div>

                        <button
                            onClick={onApply}
                            disabled={!canApply}
                        >
                            Apply
                        </button>
                    </div>

                    {appliedDates.start && (
                        <HistoricalUsageChartView
                            stationId={stationId}
                            startDate={appliedDates.start}
                            endDate={appliedDates.end}
                        />
                    )}
                </div>
            )}
        </div>
    );
}