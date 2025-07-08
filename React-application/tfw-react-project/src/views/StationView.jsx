import { useParams } from 'react-router';
import { useState } from 'react';
import AverageUsageChart from '../components/AverageUsageChart';
import Breadcrumbs from '../components/Breadcrumbs';
import './StationView.css';

export default function StationView() {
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
          <AverageUsageChart stationId={stationId} />
        </div>
      )}
    </div>
  );
}