import { Route, Routes } from "react-router";
import AdminDashboard from "./components/Admin/AdminDashboard.jsx";
import Sensors from "./components/SensorDisplay/SensorDisplay.jsx";
import StationListView from "./components/StationListView/StationListView.jsx";
import StationsProvider from "./contexts/StationsProvider.jsx";
import { OverviewStreamProvider } from "./contexts/OverviewStreamContext.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import Overview from "./pages/Overview/Overview.jsx";
import Reports from "./pages/Reports/reports.jsx";
import Stations from "./pages/Stations/Stations.jsx";
import "./styles/App.css";

function App() {
  return (
    <>
      <div id="dashboard-container">
        <StationsProvider>
          <OverviewStreamProvider>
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
                <Route path="/admin" element={<AdminDashboard />} />
              </Routes>
            </DashboardLayout>
          </OverviewStreamProvider>
        </StationsProvider>
      </div>
    </>
  );
}

export default App;
