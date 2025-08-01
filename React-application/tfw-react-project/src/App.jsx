import { Route, Routes } from "react-router";
import CameraManager from "./components/Admin/CameraManager.jsx";
import StationManager from "./components/Admin/StationManager.jsx";
import ImageUpload from "./components/ImageUpload/ImageUpload.jsx";
import StationListView from "./components/StationListView/StationListView.jsx";
import StationsProvider from "./contexts/StationsProvider.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import Overview from "./pages/Overview/Overview.jsx";
import Sensors from "./components/SensorDisplay/SensorDisplay.jsx";
import Stations from "./pages/Stations/Stations.jsx";
import CameraCalibrationUploader from "./components/CameraCalibration/CameraCalibrationUploader.jsx";
import "./styles/App.css";
import Reports from "./pages/Reports/reports.jsx";
import "./styles/App.css";

function App() {
  return (
    <>
      <div id="dashboard-container">
        <StationsProvider>
          <DashboardLayout>
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/stations" element={<StationListView />} />
              <Route path="/stations/:id" element={<Stations />} />
              <Route path="/stations/sensors/:id" element={<Sensors />} />
              <Route path="/reports" element={<Reports />}></Route>
              <Route path="/upload" element={<ImageUpload />} />
              <Route
                path="/calibrate"
                element={<CameraCalibrationUploader />}
              />
              <Route path="/admin-stations" element={<StationManager />} />
              <Route path="/admin-cameras" element={<CameraManager />} />
            </Routes>
          </DashboardLayout>
        </StationsProvider>
      </div>
    </>
  );
}

export default App;
