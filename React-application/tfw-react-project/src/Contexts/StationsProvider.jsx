import { useState, useEffect } from "react";
import { StationsContext } from "./StationsContext";

export default function StationsProvider({ children }) {
    const [stations, setStations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch('http://localhost:8080/api/stations')
            .then(response => {
                if(!response.ok) {
                    throw new Error(response.statusText);
                }
                return response.json();
            })
            .then(data => setStations(data))
            .catch(error => setError(error.message))
            .finally(() => setLoading(false));
    }, []);

    return (
        <StationsContext.Provider value={{stations, loading, error}}>
            {children}
        </StationsContext.Provider>
    );
}
