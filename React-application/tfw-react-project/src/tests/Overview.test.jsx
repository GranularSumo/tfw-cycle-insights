import Overview from "../pages/Overview/Overview.jsx";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("../components/StationMap/StationMap.jsx", () => ({
    default: () => <div data-testid="station-map" />,
}));

vi.mock("../components/LiveLeaderboard/LiveLeaderboard.jsx", () => ({
    default: () => <div data-testid="live-leaderboard" />,
}));

vi.mock("../components/Overview/OverviewWidget.jsx", () => ({
    default: () => <div data-testid="overview-widget" />,
}));

vi.mock("../components/OverCapacityChart/OverCapacity.jsx", () => ({
    default: () => <div data-testid="stations-over-capacity-donut" />,
}));


describe("Overview component", () => {
    it("renders all child components", () => {
        render(<Overview />);

        expect(screen.getByTestId("overview-widget")).toBeInTheDocument();
        expect(screen.getByTestId("stations-over-capacity-donut")).toBeInTheDocument();
        expect(screen.getByTestId("live-leaderboard")).toBeInTheDocument();
        expect(screen.getByTestId("station-map")).toBeInTheDocument();

        expect(screen.getByRole("heading", { name: /live dashboard/i })).toBeInTheDocument();
        expect(screen.getByText(/usage rates across the network/i)).toBeInTheDocument();
    });
});
