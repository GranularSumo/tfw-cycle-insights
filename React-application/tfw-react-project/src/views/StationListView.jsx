import { Link } from 'react-router'
import { useState, useEffect } from 'react'
import './StationListView.css'

export default function StationListView() {
    const [stations, setStations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        async function fetchStations() {
            try {
                const response = await fetch("http://localhost:8080/api/stations");
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                const data = await response.json();
                setStations(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchStations();

    }, []);

    if (loading) return <div>Loading Stations...</div>;
    if (error) return <div className='error'>Error: {error}</div>;

    return (
        <div>
            <h2>Station List</h2>

            {stations.length === 0 
                ? <p>No Stations Found.</p>
                : (
                    <ul>
                        {stations.map(station => (
                            <li key={station.id}>
                                <Link to={`/stations/${station.id}`}>
                                    {station.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )
            }        
        </div>
    );
}