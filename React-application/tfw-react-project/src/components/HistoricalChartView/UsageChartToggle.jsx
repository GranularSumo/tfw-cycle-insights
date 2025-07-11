import { useParams } from 'react-router';
import { useState } from 'react';
import StationIdView from '../../pages/IndividualStationView/StationIdView.jsx';
import Breadcrumbs from '../Breadcrumbs/Breadcrumbs.jsx';
import './UsageChartToggle.css';

export default function UsageChartToggle() {
  const { id } = useParams();            
  const stationId = Number(id);
  const [showHistorical, setShowHistorical] = useState(false);

  return (
    <div id='station-view'>

      <Breadcrumbs />

      <button
        onClick={() => setShowHistorical(prev => !prev)}
        className='toggle-btn'
      >
        {showHistorical ? 'Hide' : 'Show'} Historical View
      </button>

      {showHistorical && (
        <div className='chart-container'>
          <StationIdView stationId={stationId} />
        </div>
      )}
    </div>
  );
}