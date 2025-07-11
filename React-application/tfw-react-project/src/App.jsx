import { Routes, Route } from 'react-router'
import DashboardLayout from './Layouts/DashboardLayout';
import ImageUpload from './components/imageUpload'
import Overview from './components/Overview'
import StationView from './views/StationView'
import StationListView from './views/StationListView';
import StationPage from "./components/StationPage";
import { StationsProvider } from './Contexts/StationsContext';
import StationsProvider from './Contexts/StationsProvider';
import './App.css'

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
            <Route path='/stations/sensors/:id' element={<StationPage />} />
            <Route path='/upload' element={<ImageUpload />} />
          </Routes>
        </DashboardLayout>
        </StationsProvider>
      </div>
    </>
  )
}

export default App;