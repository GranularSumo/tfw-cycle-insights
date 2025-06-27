import React from "react";
import "./Navbar.css";

const Navbar = () => (
    <nav>
        <ul>
            <li><a href="/Dashboard">Home</a></li>
            <li><a href="/Stations">Stations</a></li>
            <li><a href="/Routes">Routes</a></li>
        </ul>
    </nav>
);

export default Navbar;
