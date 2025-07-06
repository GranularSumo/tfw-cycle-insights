import { Link } from 'react-router'
import { useStations } from '../Contexts/StationsContext';
import './StationListView.css'

export default function StationListView() {
    const { stations, loading, error } = useStations();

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