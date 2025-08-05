// import logo from '../assets/icons/tfw.png'
import { NavLink } from "react-router";
import "./Sidebar.css";

export default function Sidebar() {
  return (
    <>
      <div id="sidebar">
        <div id="main-branding">
          <h1>
            Transport <br />
            for <br />
            Wales
          </h1>
        </div>

        <div className="separator"></div>

        <div id="top-nav">
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? "active-view" : undefined)}
          >
            Overview
          </NavLink>

          <NavLink
            to="/stations"
            className={({ isActive }) => (isActive ? "active-view" : undefined)}
          >
            Stations
          </NavLink>

          <NavLink
            to="/reports"
            className={({ isActive }) => (isActive ? "active-view" : undefined)}
          >
            Reports
          </NavLink>
        </div>

        <div id="bottom-nav">
          <NavLink
            to="/upload"
            className={({ isActive }) => (isActive ? "active-view" : undefined)}
          >
            Upload
          </NavLink>

          <NavLink
            to="/help"
            className={({ isActive }) => (isActive ? "active-view" : undefined)}
          >
            Help
          </NavLink>

          <NavLink
            to="/logout"
            className={({ isActive }) => (isActive ? "active-view" : undefined)}
          >
            Logout
          </NavLink>
        </div>

        <div className="separator"></div>

        <div className="branding">46% Good Software</div>
      </div>
    </>
  );
}
