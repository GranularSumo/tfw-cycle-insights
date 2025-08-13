import { useCallback, useEffect, useState } from "react";
import { ENDPOINTS } from "../api.js";
import { StationsContext } from "./StationsContext";

export default function StationsProvider({ children }) {
  const [stations, setStations] = useState([]);
  const [details, setDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetch(ENDPOINTS.STATION).then((r) =>
        r.ok ? r.json() : Promise.reject(r.statusText),
      ),
      fetch(ENDPOINTS.DETAILS).then((r) =>
        r.ok ? r.json() : Promise.reject(r.statusText),
      ),
    ])
      .then(([stationsData, detailsData]) => {
        setStations(stationsData);
        setDetails(detailsData);
        setError(null);
      })
      .catch((err) => setError(err.toString()))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <StationsContext.Provider value={{ stations, details, loading, error, refreshStations: fetchData }}>
      {children}
    </StationsContext.Provider>
  );
}
