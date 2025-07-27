import React, { useContext, useEffect, useState } from 'react';
import { StationsContext } from '../../contexts/StationsContext';

const LiveLeaderboard = () => {
    const { stations } = useContext(StationsContext);
    const [topStations, setTopStations] = useState([]);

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

    return (
        <div className="leaderboard">
            <h2>Top 5 stations by usage</h2>
            <ol>
                {topStations.map((station) => (
                    <li key={station.id}>
                        <strong>{station.name}</strong>: {Math.round(station.usageRate * 100)}%
                    </li>
                ))}
            </ol>
        </div>
    );
};

export default LiveLeaderboard;
