<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> b40f5e5d992a0d756214c528da39629142fbba23
import { Route, Routes } from 'react-router';
import AdminDashboard from './components/Admin/AdminDashboard.jsx';
import Sensors from './components/SensorDisplay/SensorDisplay.jsx';
import StationListView from './components/StationListView/StationListView.jsx';
import StationsProvider from './contexts/StationsProvider.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import Overview from './pages/Overview/Overview.jsx';
import Reports from './pages/Reports/reports.jsx';
<<<<<<< HEAD
=======
import { Route, Routes } from "react-router";
import AdminDashboard from "./components/Admin/AdminDashboard.jsx";
import CameraManager from "./components/Admin/CameraManager.jsx";
import StationManager from "./components/Admin/StationManager.jsx";
import ImageUpload from "./components/ImageUpload/ImageUpload.jsx";
import Sensors from "./components/SensorDisplay/SensorDisplay.jsx";
import StationListView from "./components/StationListView/StationListView.jsx";
import StationsProvider from "./contexts/StationsProvider.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import Overview from "./pages/Overview/Overview.jsx";
import Reports from "./pages/Reports/reports.jsx";
>>>>>>> 66cb5c1b48cca2e2428a6728e478394874168719
=======
>>>>>>> b40f5e5d992a0d756214c528da39629142fbba23
import Stations from "./pages/Stations/Stations.jsx";
import "./styles/App.css";

function App() {
  return (
    <>
      <div id="dashboard-container">
        <StationsProvider>
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> b40f5e5d992a0d756214c528da39629142fbba23
        <DashboardLayout>
          <Routes>
            <Route path='/' element={<Overview />} />
            <Route path='/stations' element={<StationListView />} />
            <Route path='/stations/:id' element={<Stations />} />
            <Route path="/stations/:stationId/sensors" element={<Sensors />} />
            <Route path='/reports' element={<Reports/>}></Route>
            <Route path='/admin' element={<AdminDashboard />} />
          </Routes>
        </DashboardLayout>
<<<<<<< HEAD
=======
          <DashboardLayout>
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/stations" element={<StationListView />} />
              <Route path="/stations/:id" element={<Stations />} />
              <Route
                path="/stations/:stationId/sensors"
                element={<Sensors />}
              />
              <Route path="/reports" element={<Reports />}></Route>
              <Route path="/upload" element={<ImageUpload />} />
              {/*Keeping all admin paths for now to avoid conflicts until dashboard story is started*/}
              <Route path="/admin-stations" element={<StationManager />} />
              <Route path="/admin-cameras" element={<CameraManager />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </DashboardLayout>
>>>>>>> 66cb5c1b48cca2e2428a6728e478394874168719
=======
>>>>>>> b40f5e5d992a0d756214c528da39629142fbba23
        </StationsProvider>
      </div>
    </>
  );
}

export default App;
