import { Routes, Route } from 'react-router'
import DashboardLayout from './layouts/DashboardLayout.jsx';
import ImageUpload from './components/ImageUpload/ImageUpload.jsx'
import Overview from './pages/Overview/Overview.jsx'
import StationListView from './components/StationListView/StationListView.jsx';
import StationsProvider from './contexts/StationsProvider.jsx';
import Sensors from './components/SensorDisplay/SensorDisplay.jsx'
import './styles/App.css'
import Stations from "./pages/Stations/Stations.jsx";
import Map from "./pages/Map/Map.jsx";
import CameraCalibrationUploader from "./components/CameraCalibration/CameraCalibrationUploader.jsx";

function App() {
  return (
    <>
      <div id='dashboard-container'>
        <StationsProvider>
        <DashboardLayout>
          <Routes>
            <Route path='/' element={<Overview />} />
            <Route path='/stations' element={<StationListView />} />
            <Route path='/stations/:id' element={<Stations />} />
            <Route path='/stations/sensors/:id' element={<Sensors />} />
            <Route path='/upload' element={<ImageUpload />} />
            <Route path='/map' element={<Map />} />
            <Route path='/calibrate' element={<CameraCalibrationUploader />} />
          </Routes>
        </DashboardLayout>
        </StationsProvider>
      </div>
    </>
  )
}

export default App;