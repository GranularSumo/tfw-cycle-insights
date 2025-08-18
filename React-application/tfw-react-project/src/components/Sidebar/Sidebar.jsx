import React from "react";
import { NavLink } from "react-router";
import tfwLogo from "../../assets/tfw_logo.jpg";
import styles from "./Sidebar.module.css";

export default function Sidebar() {
  return (
    <div id={styles.sidebar}>
      <div id={styles.mainBranding}>
        <img src={tfwLogo} alt="Transport for Wales" className={styles.logoImage} />
      </div>

      <div className={styles.separator} />

      <nav id={styles.topNav}>
        <NavLink
          to="/"
          className={({ isActive }) =>
            isActive ? `${styles.navLink} ${styles.activeView}` : styles.navLink
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/stations"
          className={({ isActive }) =>
            isActive ? `${styles.navLink} ${styles.activeView}` : styles.navLink
          }
        >
          Stations
        </NavLink>

        <NavLink
          to="/reports"
          className={({ isActive }) =>
            isActive ? `${styles.navLink} ${styles.activeView}` : styles.navLink
          }
        >
          Reports
        </NavLink>

        <NavLink
          to="/admin"
          className={({ isActive }) =>
            isActive ? `${styles.navLink} ${styles.activeView}` : styles.navLink
          }
        >
          Admin
        </NavLink>
      </nav>

      <div className={styles.separator} />
      <div className={styles.bottomText}>Bicycle Capacity Tracker</div>
    </div>
  );
}
