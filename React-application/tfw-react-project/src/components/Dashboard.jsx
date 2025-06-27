import React from "react";
import "./Dashboard.css";
import Header from "./Header.jsx";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";

const Dashboard = () => {
    const totalSpaces = 1668;
    const availableSpaces = 743;
    const usageRate = Math.round(((totalSpaces - availableSpaces) / totalSpaces) * 100);

    return (
        <>
            <Header />
            <Navbar />

            <main>
                <h2>Yo we got hella cycles</h2>
                <p>Wish we could count em tho</p>

                <div className="stats-container">
                    <div id="total">
                        <p>Total spaces</p>
                        <p>{totalSpaces}</p>
                    </div>

                    <div id="available">
                        <p>Available spaces</p>
                        <p>{availableSpaces}</p>
                    </div>

                    <div id="usage">
                        <p>Usage rate</p>
                        <p>{usageRate}%</p>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
};

export default Dashboard;
