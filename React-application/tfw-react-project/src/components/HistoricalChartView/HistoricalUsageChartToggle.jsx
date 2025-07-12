import { useParams } from 'react-router';
import { useState } from 'react';
import HistoricalUsageChartView from './HistoricalUsageChartView.jsx';
import Breadcrumbs from '../Breadcrumbs/Breadcrumbs.jsx';
import './HistoricalUsageChartToggle.css';

export default function HistoricalUsageChartToggle() {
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
          <HistoricalUsageChartView stationId={stationId} />
        </div>
      )}
    </div>
  );
}