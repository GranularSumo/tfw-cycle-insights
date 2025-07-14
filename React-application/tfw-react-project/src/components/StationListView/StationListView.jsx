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
                    <table>
                        <thead>
                        <tr>
                            <th>Station Name</th>
                            <th>Local Authority</th>
                            <th>Cameras</th>
                            <th>Sensors</th>
                            <th>Live Data</th>
                            <th>Sensors Present</th>
                        </tr>
                        </thead>
                        <tbody>
                        {stations.map(station => (
                            <tr key={station.id}>
                                <td>
                                    <Link to={`/stations/${station.id}`}>
                                        {station.stationName}
                                    </Link>
                                </td>
                                <td>{station.localAuthorityName}</td>
                                <td>{station.cameraCount}</td>
                                <td>{station.sensorCount}</td>
                                <td>{station.hasCameras ? 'Yes' : 'No'}</td>
                                <td>{station.hasSensors ? 'Yes' : 'No'}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )
            }
        </div>

        </div>
    );
}