import React from 'react';
import { NavLink } from 'react-router';
import styles  from './Sidebar.module.css';

export default function Sidebar() {
    return (
        <div id={styles.sidebar}>

            <div id={styles.mainBranding}>
                <h1>
                    Transport<br/>for<br/>Wales
                </h1>
            </div>

            <div className={styles.separator} />

            <div id={styles.topNav}>
                <NavLink
                    to="/"
                    className={({ isActive }) =>
                        isActive ? styles.activeView : undefined
                    }
                >
                    Overview
                </NavLink>

                <NavLink
                    to="/stations"
                    className={({ isActive }) =>
                        isActive ? styles.activeView : undefined
                    }
                >
                    Stations
                </NavLink>

                <NavLink
                    to="/reports"
                    className={({ isActive }) =>
                        isActive ? styles.activeView : undefined
                    }
                >
                    Reports
                </NavLink>
            </div>

            <div id={styles.bottomNav}>
                <NavLink
                    to="/upload"
                    className={({ isActive }) =>
                        isActive ? styles.activeView : undefined
                    }
                >
                    Upload
                </NavLink>

                <NavLink
                    to="/help"
                    className={({ isActive }) =>
                        isActive ? styles.activeView : undefined
                    }
                >
                    Help
                </NavLink>

                <NavLink
                    to="/logout"
                    className={({ isActive }) =>
                        isActive ? styles.activeView : undefined
                    }
                >
                    Logout
                </NavLink>
            </div>

            <div className={styles.separator} />

            <div className={styles.branding}>
                46% Good Software
            </div>

        </div>
    );
}
