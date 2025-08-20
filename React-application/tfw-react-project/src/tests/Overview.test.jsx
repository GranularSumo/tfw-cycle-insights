import Overview from "../pages/Overview/Overview.jsx";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { StationsContext } from "../contexts/StationsContext.js";

// Mock the useOverviewStream hook
vi.mock("../hooks/useOverviewStream.jsx", () => ({
  useOverviewStream: () => ({
    occupiedCount: 10,
    stationData: new Map(),
    error: null,
    snapshotError: null,
    streamError: null,
    lastUpdate: Date.now()
  })
}));

vi.mock("../components/StationMap/StationMap.jsx", () => ({
  default: () => <div data-testid="station-map" />,
}));

vi.mock("../components/LiveLeaderboard/LiveLeaderboard.jsx", () => ({
  default: () => <div data-testid="live-leaderboard" />,
}));

vi.mock("../components/DonutChart/DonutChart.jsx", () => ({
  default: () => <div data-testid="donut-chart" />,
}));

vi.mock("../components/StatsList/StatsList.jsx", () => ({
  default: () => <div data-testid="stats-list" />,
}));

vi.mock("../components/DashboardCard/DashboardCard.jsx", () => ({
  default: ({ children, title }) => <div data-testid="dashboard-card" title={title}>{children}</div>,
}));

vi.mock("../components/TabContainer/TabContainer.jsx", () => ({
  default: ({ tabs }) => <div data-testid="tab-container">{tabs[0].content}</div>,
}));

describe("Overview component", () => {
  it("renders all child components", () => {
    const mockStations = [
      { id: 1, name: "Station 1", capacity: 20 },
      { id: 2, name: "Station 2", capacity: 30 }
    ];
    
    render(
      <StationsContext.Provider value={{ stations: mockStations, loading: false, error: null }}>
        <Overview />
      </StationsContext.Provider>
    );

    expect(screen.getByTestId("tab-container")).toBeInTheDocument();
    expect(screen.getByTestId("live-leaderboard")).toBeInTheDocument();
    expect(screen.getAllByTestId("dashboard-card")).toHaveLength(3);
    expect(screen.getAllByTestId("donut-chart")).toHaveLength(2);
    expect(screen.getAllByTestId("stats-list")).toHaveLength(2);
  });
});
