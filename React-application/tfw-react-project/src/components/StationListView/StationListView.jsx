import { Link } from 'react-router'
import { useContext } from 'react';
import { StationsContext } from '../../contexts/StationsContext.js';
import BreadCrumbs from '../Breadcrumbs/Breadcrumbs.jsx';
import './StationListView.css'
import '../ReactIcons/StationTableLiveDataIcons.jsx'
import {StationTableLiveDataCollection} from "../ReactIcons/StationTableLiveDataIcons.jsx";

export default function StationListView() {
    const { details, loading, error } = useContext(StationsContext);

    if (loading) return <div>Loading Stations...</div>;
    if (error) return <div className='error'>Error: {error}</div>;

    return (
        <div id='station-list-view'>

        <BreadCrumbs />

        <div className='station-table'>
            <h2>Station List</h2>

            {details.length === 0
                ? <p>No Stations Found.</p>
                : (
                    <table>
                        <thead>
                        <tr>
                            <th>Station Name</th>
                            <th>Local Authority</th>
                            <th>Live Data</th>
                            <th>Sensors Present</th>
                            <th>Device</th>
                            <th>No. of Cameras</th>
                            <th>No. of Sensors</th>
                        </tr>
                        </thead>
                        <tbody>
                        {details.map(station => (
                            <tr key={station.stationId} className={'station-table-row'}>
                                <td>
                                    <Link to={`/stations/${station.stationId}`}>
                                        {station.stationName}
                                    </Link>
                                </td>
                                <td>{station.localAuthorityName}</td>
                                <td>{station.hasCameras ? 'Yes' : 'No'}</td>
                                <td>{station.hasSensors ? 'Yes' : 'No'}</td>
                                <td>
                                    <StationTableLiveDataCollection
                                    hasCameras={station.hasCameras}
                                    hasSensors={station.hasSensors}
                                    />
                                </td>
                                <td>{station.cameraCount}</td>
                                <td>{station.sensorCount}</td>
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