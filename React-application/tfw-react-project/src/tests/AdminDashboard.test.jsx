import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import AdminDashboard from "../components/Admin/AdminDashboard.jsx";
import { StationsContext } from "../contexts/StationsContext.js";

const mockContextValue = {
  stations: [
    {
      id: 1,
      name: "Cardiff Central",
      capacity: 50,
      localAuthorityId: 1,
    },
  ],
};

vi.mock("../components/Admin/StationManager", () => ({
  default: () => <div data-testid="station-manager">Station Manager Component</div>,
}));

vi.mock("../components/Admin/CameraManager", () => ({
  default: () => <div data-testid="camera-manager">Camera Manager Component</div>,
}));

vi.mock("../components/Admin/ManualUpload", () => ({
  default: () => <div data-testid="manual-upload">Manual Upload Component</div>,
}));

afterEach(() => {
  vi.resetAllMocks();
});

const renderAdminDashboard = () => {
  return render(
    <StationsContext.Provider value={mockContextValue}>
      <AdminDashboard />
    </StationsContext.Provider>,
  );
};

describe("AdminDashboard Component", () => {
  test("showElements", () => {
    renderAdminDashboard();

    expect(screen.getByText("Station Management")).toBeInTheDocument();
    expect(screen.getByText("Camera Management")).toBeInTheDocument();
    expect(screen.getByText("Manual Detection")).toBeInTheDocument();
  });

  test("defaultToStationsTab", () => {
    renderAdminDashboard();

    const stationButton = screen.getByText("Station Management");
    expect(stationButton).toHaveClass("active");
    
    const cameraButton = screen.getByText("Camera Management");
    const detectionButton = screen.getByText("Manual Detection");
    expect(cameraButton).not.toHaveClass("active");
    expect(detectionButton).not.toHaveClass("active");
    
    expect(screen.getByTestId("station-manager")).toBeInTheDocument();
    expect(screen.queryByTestId("camera-manager")).not.toBeInTheDocument();
    expect(screen.queryByTestId("manual-upload")).not.toBeInTheDocument();
  });

  test("switchToCameraTab", () => {
    renderAdminDashboard();

    const cameraButton = screen.getByText("Camera Management");
    fireEvent.click(cameraButton);
    expect(cameraButton).toHaveClass("active");
    
    const stationButton = screen.getByText("Station Management");
    const detectionButton = screen.getByText("Manual Detection");
    expect(stationButton).not.toHaveClass("active");
    expect(detectionButton).not.toHaveClass("active");
    
    expect(screen.getByTestId("camera-manager")).toBeInTheDocument();
    expect(screen.queryByTestId("station-manager")).not.toBeInTheDocument();
    expect(screen.queryByTestId("manual-upload")).not.toBeInTheDocument();
  });

  test("switchToDetectionTab", () => {
    renderAdminDashboard();

    const detectionButton = screen.getByText("Manual Detection");
    fireEvent.click(detectionButton);
    expect(detectionButton).toHaveClass("active");
    
    const stationButton = screen.getByText("Station Management");
    const cameraButton = screen.getByText("Camera Management");
    expect(stationButton).not.toHaveClass("active");
    expect(cameraButton).not.toHaveClass("active");
    
    // Manual upload should be visible
    expect(screen.getByTestId("manual-upload")).toBeInTheDocument();
    expect(screen.queryByTestId("station-manager")).not.toBeInTheDocument();
    expect(screen.queryByTestId("camera-manager")).not.toBeInTheDocument();
  });

  test("switchBackToStationsTab", () => {
    renderAdminDashboard();

    expect(screen.getByTestId("station-manager")).toBeInTheDocument();
    
    const cameraButton = screen.getByText("Camera Management");
    fireEvent.click(cameraButton);
    expect(screen.getByTestId("camera-manager")).toBeInTheDocument();
    
    const stationButton = screen.getByText("Station Management");
    fireEvent.click(stationButton);
    
    expect(stationButton).toHaveClass("active");
    expect(cameraButton).not.toHaveClass("active");
    expect(screen.getByTestId("station-manager")).toBeInTheDocument();
    expect(screen.queryByTestId("camera-manager")).not.toBeInTheDocument();
  });

  test("wrappedComponents", () => {
    renderAdminDashboard();

    // Components are wrapped in tabs
    const stationManager = screen.getByTestId("station-manager");
    expect(stationManager.parentElement).toHaveClass("tab-panel");
    
    const cameraButton = screen.getByText("Camera Management");
    fireEvent.click(cameraButton);
    const cameraManager = screen.getByTestId("camera-manager");
    expect(cameraManager.parentElement).toHaveClass("tab-panel");
    
    const detectionButton = screen.getByText("Manual Detection");
    fireEvent.click(detectionButton);
    const manualUpload = screen.getByTestId("manual-upload");
    expect(manualUpload.parentElement).toHaveClass("tab-panel");
  });

  test("onlyOneTabActive", () => {
    renderAdminDashboard();

    const stationButton = screen.getByText("Station Management");
    const cameraButton = screen.getByText("Camera Management");
    const detectionButton = screen.getByText("Manual Detection");

    expect(stationButton).toHaveClass("active");
    expect(cameraButton).not.toHaveClass("active");
    expect(detectionButton).not.toHaveClass("active");

    fireEvent.click(cameraButton);
    expect(stationButton).not.toHaveClass("active");
    expect(cameraButton).toHaveClass("active");
    expect(detectionButton).not.toHaveClass("active");

    fireEvent.click(detectionButton);
    expect(stationButton).not.toHaveClass("active");
    expect(cameraButton).not.toHaveClass("active");
    expect(detectionButton).toHaveClass("active");
  });

  test("onlyOneComponentVisible", () => {
    renderAdminDashboard();

    expect(screen.getByTestId("station-manager")).toBeInTheDocument();
    expect(screen.queryByTestId("camera-manager")).not.toBeInTheDocument();
    expect(screen.queryByTestId("manual-upload")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Camera Management"));
    expect(screen.queryByTestId("station-manager")).not.toBeInTheDocument();
    expect(screen.getByTestId("camera-manager")).toBeInTheDocument();
    expect(screen.queryByTestId("manual-upload")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Manual Detection"));
    expect(screen.queryByTestId("station-manager")).not.toBeInTheDocument();
    expect(screen.queryByTestId("camera-manager")).not.toBeInTheDocument();
    expect(screen.getByTestId("manual-upload")).toBeInTheDocument();
  });
});
