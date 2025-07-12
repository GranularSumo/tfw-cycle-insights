import { Link } from 'react-router'
import { useContext } from 'react';
import { StationsContext } from '../../contexts/StationsContext.js';
import BreadCrumbs from '../Breadcrumbs/Breadcrumbs.jsx';
import './StationListView.css'

export default function StationListView() {
    const { stations, loading, error } = useContext(StationsContext);

    if (loading) return <div>Loading Stations...</div>;
    if (error) return <div className='error'>Error: {error}</div>;

    return (
        <div id='station-list-view'>

        <BreadCrumbs />

        <div className='list-container'>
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
        
        </div>
    );
}