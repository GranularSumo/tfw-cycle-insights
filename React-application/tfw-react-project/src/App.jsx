import { Routes, Route } from 'react-router'
import DashboardLayout from './layouts/DashboardLayout.jsx';
import ImageUpload from './components/ImageUpload/ImageUpload.jsx'
import Overview from './pages/Overview/Overview.jsx'
import HistoricalUsageChartToggle from './components/HistoricalChartView/HistoricalUsageChartToggle.jsx'
import StationView from './components/StationLatestCount/StationViewLatestCount.jsx';
import StationListView from './components/StationListView/StationListView.jsx';
import SensorDisplay from "./components/SensorDisplay/SensorDisplay.jsx";
import StationsProvider from './contexts/StationsProvider.jsx';
import './styles/App.css'

function App() {
  return (
    <>
      <div id='dashboard-container'>
        <StationsProvider>
        <DashboardLayout>
          <Routes>
            <Route path='/' element={<Overview />} />
            <Route path='/stations' element={<StationListView />} />
            <Route path='/stations/:id' element={<StationView />} />
            <Route path='/stations/:id' element={<HistoricalUsageChartToggle />} />
            <Route path='/stations/sensors/:id' element={<SensorDisplay />} />
            <Route path='/upload' element={<ImageUpload />} />
          </Routes>
        </DashboardLayout>
        </StationsProvider>
      </div>
    </>
  )
}

export default App;