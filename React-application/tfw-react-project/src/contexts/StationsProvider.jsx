import { useState, useEffect } from "react";
import { StationsContext } from "./StationsContext";
import {ENDPOINTS} from "../api.js";

export default function StationsProvider({ children }) {
    const [stations, setStations] = useState([]);
    const [details, setDetails] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            fetch(ENDPOINTS.STATION).then(r => r.ok ? r.json() : Promise.reject(r.statusText)),
            fetch(ENDPOINTS.DETAILS).then(r => r.ok ? r.json() : Promise.reject(r.statusText)),
        ])
            .then(([stationsData, detailsData]) => {
                setStations(stationsData);
                setDetails(detailsData);
                setError(null);
            })
            .catch(err => setError(err.toString()))
            .finally(() => setLoading(false));
    }, []);

    return (
        <StationsContext.Provider value={{stations,details, loading, error}}>
            {children}
        </StationsContext.Provider>
    );
}
