import { useOverviewStreamContext } from "./useOverviewStreamContext.jsx";

export function useOverviewStream() {
  const context = useOverviewStreamContext();

  return {
    occupiedCount: context.occupiedCount,
    stationData: context.stationData,
    error: context.error,
    snapshotError: context.snapshotError,
    streamError: context.streamError,
    lastUpdate: context.lastUpdate
  };
}
