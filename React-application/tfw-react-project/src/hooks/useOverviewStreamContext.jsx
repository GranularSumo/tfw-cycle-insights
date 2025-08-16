import { useContext } from "react";
import { createContext } from "react";

export const OverviewStreamContext = createContext();

export function useOverviewStreamContext() {
  const context = useContext(OverviewStreamContext);
  if (!context) {
    throw new Error("useOverviewStreamContext must be used within an OverviewStreamProvider");
  }
  return context;
}