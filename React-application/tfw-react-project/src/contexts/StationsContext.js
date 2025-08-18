import { createContext } from "react";

export const StationsContext = createContext({
  stations: [],
  details: [],
  loading: true,
  error: null,
  refreshStations: () => {}
});
