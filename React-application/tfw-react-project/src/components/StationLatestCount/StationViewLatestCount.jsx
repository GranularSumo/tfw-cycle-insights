import {useParams} from 'react-router';
import {useContext, useEffect, useState} from 'react';
import AverageUsageChart from '../HistoricalChartView/HistoricalUsageChartView';
import Breadcrumbs from '../Breadcrumbs/Breadcrumbs';
import {StationsContext} from '../../contexts/StationsContext.js';
import './StationViewLatestCount.css';

export default function StationView() {
    const {id} = useParams();
    const stationId = Number(id);

    const {stations, loading: stationsLoading, error: stationsError} = useContext(StationsContext);
    const station = stations.find(s => s.id === stationId);

    const [bikeCount, setBikeCount] = useState(null);
    const [timestamp, setTimestamp] = useState(null);
    const [loadingLive, setLoadingLive] = useState(true);
    const [liveError, setLiveError] = useState(null);
    const [showHistorical, setShowHistorical] = useState(false);

    useEffect(() => {
        const fetchLiveData = async () => {
            try {
                // fe
                const res = await fetch(`http://localhost:8080/api/stations/${stationId}/latest-count`);

                if (!res.ok) {
                    throw new Error("Failed to fetch live count");
                }

                const data = await res.json();

                // console.log("Live count data:", data); // Testing

                setBikeCount(data.count);
                setTimestamp(data.timestamp);

            } catch (err) {
                setLiveError(err.message);
            } finally {
                setLoadingLive(false);
            }
        };

        fetchLiveData();

        const interval = setInterval(fetchLiveData, 10000); // auto-refreshes every 10 sec
        return () => clearInterval(interval);
    }, [stationId]);

    if (stationsLoading || loadingLive) return <div>Loading station data...</div>;
    if (stationsError || liveError) return <div className="error">Error: {stationsError || liveError}</div>;
    if (!station) return <div className="error">Station not found</div>;

    return (
        <div id="station-view">
            <Breadcrumbs/>

            <h2>{station.name}</h2>
            <div className="live-info">
                <p><strong>Capacity:</strong> {station.capacity}</p>
                <p><strong>Live Bike Count:</strong> {bikeCount}</p>
                <p><strong>Last Updated:</strong> {new Date(timestamp).toLocaleString()}</p>
            </div>

            <button
                onClick={() => setShowHistorical(prev => !prev)}
                className='toggle-btn'
            >
                {showHistorical ? 'Hide' : 'Show'} Historical View
            </button>

            {showHistorical && (
                <div className='chart-container'>
                    <AverageUsageChart stationId={stationId}/>
                </div>
            )}
        </div>
    );
}
