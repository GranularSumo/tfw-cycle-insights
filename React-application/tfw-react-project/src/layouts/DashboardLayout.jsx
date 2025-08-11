import Sidebar from "../components/Sidebar/Sidebar";
import "./DashboardLayout.css";
import BreadCrumbs from "../components/Breadcrumbs/Breadcrumbs.jsx";

export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="main-content">
          <BreadCrumbs></BreadCrumbs>
        <main>{children}</main>
      </div>
    </div>
  );
}
