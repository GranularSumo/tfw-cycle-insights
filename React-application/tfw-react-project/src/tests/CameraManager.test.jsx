import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import CameraManager from "../components/Admin/CameraManager.jsx";
import { StationsContext } from "../contexts/StationsContext.js";

const mockStations = [
  {
    id: 1,
    name: "Cardiff",
    capacity: 50,
    localAuthorityId: 1,
  },
  {
    id: 2,
    name: "Newport",
    capacity: 25,
    localAuthorityId: 2,
  },
];

const mockCameras = [
  {
    id: 1,
    name: "Camera 1",
    stationId: 1,
    calibrated: true,
  },
  {
    id: 2,
    name: "Camera 2",
    stationId: 1,
    calibrated: false,
  },
];

const mockContextValue = {
  stations: mockStations,
};

vi.mock("../components/DropdownFilter/DropdownFilter", () => ({
  default: ({ options, onSelect }) => (
    <select
      data-testid="station-dropdown"
      onChange={(e) => {
        const option = options.find(
          (opt) => opt.id?.toString() === e.target.value,
        ) || { id: null };
        onSelect(option);
      }}
    >
      {options.map((option, index) => (
        <option key={index} value={option.id}>
          {option.name}
        </option>
      ))}
    </select>
  ),
}));

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();

  global.fetch = vi.fn((url) => {
    if (url === "/api/stations/1/cameras") {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockCameras),
      });
    }
    if (url === "/api/stations/2/cameras") {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({}),
    });
  });

  global.prompt = vi.fn(() => "Test Camera");

  global.confirm = vi.fn(() => true);
  global.alert = vi.fn();
});

afterEach(() => {
  vi.resetAllMocks();
});

const renderCameraManager = () => {
  return render(
    <StationsContext.Provider value={mockContextValue}>
      <CameraManager />
    </StationsContext.Provider>,
  );
};

describe("CameraManager Component", () => {
  test("showElements", async () => {
    renderCameraManager();

    expect(screen.getByText("Camera Manager")).toBeInTheDocument();
    expect(screen.getByTestId("station-dropdown")).toBeInTheDocument();
    expect(screen.getByText("Select Station")).toBeInTheDocument();
    expect(
      screen.getByText("Choose a station to manage its cameras"),
    ).toBeInTheDocument();

    expect(screen.getByText("Active Stations")).toBeInTheDocument();
    expect(screen.getByText("Total Cameras")).toBeInTheDocument();
    expect(screen.getByText("Calibrated")).toBeInTheDocument();
    expect(screen.getByText("Need Calibrating")).toBeInTheDocument();
  });

  test("selectStation", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/stations/1/cameras");
    });

    await waitFor(() => {
      expect(screen.getByText("Cameras")).toBeInTheDocument();
      expect(
        screen.getByText("2 cameras registered at Cardiff"),
      ).toBeInTheDocument();
      expect(screen.getByText("Add Camera")).toBeInTheDocument();
    });
  });

  test("loadCameras", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByText("Camera 1")).toBeInTheDocument();
      expect(screen.getByText("Camera 2")).toBeInTheDocument();
      expect(screen.getAllByText("Calibrated")).toHaveLength(2); // Dashboard + Camera card
      expect(screen.getByText("Not Calibrated")).toBeInTheDocument();
    });
  });

  test("stationWithNoCameras", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "2" } });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/stations/2/cameras");
    });

    await waitFor(() => {
      expect(
        screen.getByText("No cameras available for this station"),
      ).toBeInTheDocument();
    });
  });

  test("enableAddCamera", async () => {
    renderCameraManager();

    // Add Camera button should not be visible initially
    expect(screen.queryByText("Add Camera")).not.toBeInTheDocument();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByText("Add Camera")).toBeInTheDocument();
      expect(screen.getByText("Add Camera")).not.toBeDisabled();
    });
  });

  test("showDeleteButtonsOnCameraCards", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByText("Camera 1")).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByTitle("Remove camera");
    expect(deleteButtons).toHaveLength(2);
  });

  test("clearCamerasOnStationChange", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(
        screen.getByText("2 cameras registered at Cardiff"),
      ).toBeInTheDocument();
    });

    const camera1 = screen.getByText("Camera 1");
    fireEvent.click(camera1);

    await waitFor(() => {
      expect(screen.getByText("Currently Selected Camera")).toBeInTheDocument();
    });

    fireEvent.change(dropdown, { target: { value: "2" } });

    await waitFor(() => {
      expect(
        screen.getByText("No cameras available for this station"),
      ).toBeInTheDocument();
      expect(
        screen.queryByText("Currently Selected Camera"),
      ).not.toBeInTheDocument();
    });
  });

  test("handleAddCamera", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "/api/stations/1/cameras" && !options) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCameras),
        });
      }
      if (url === "/api/cameras" && options.method === "POST") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 3, stationId: 1 }),
        });
      }
      if (url === "/api/stations/1/cameras" && !options) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              ...mockCameras,
              { id: 3, name: "Test Camera", stationId: 1, calibrated: false },
            ]),
        });
      }
    });

    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByText("Add Camera")).toBeInTheDocument();
    });

    const addButton = screen.getByText("Add Camera");
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/cameras", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stationId: 1,
          name: "Test Camera",
        }),
      });
      expect(global.alert).toHaveBeenCalledWith("Camera successfully added");
    });
  });

  test("enterEditMode", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const camera1 = screen.getByText("Camera 1");
      fireEvent.click(camera1);
    });

    await waitFor(() => {
      const editButton = screen.getByTitle("Edit camera name");
      fireEvent.click(editButton);
    });

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Enter camera name")).toBeInTheDocument();
      expect(screen.getByTitle("Save changes")).toBeInTheDocument();
      expect(screen.getByTitle("Cancel editing")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Camera 1")).toBeInTheDocument();
    });
  });

  test("cancelEditMode", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const camera1 = screen.getByText("Camera 1");
      fireEvent.click(camera1);
    });

    await waitFor(() => {
      const editButton = screen.getByTitle("Edit camera name");
      fireEvent.click(editButton);
    });

    await waitFor(() => {
      const nameInput = screen.getByPlaceholderText("Enter camera name");
      fireEvent.change(nameInput, { target: { value: "Test" } });
    });

    const cancelButton = screen.getByTitle("Cancel editing");
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(screen.queryByPlaceholderText("Enter camera name")).not.toBeInTheDocument();
      expect(screen.getByTitle("Edit camera name")).toBeInTheDocument();
      expect(screen.getByText("Currently Selected Camera")).toBeInTheDocument();
    });
  });

  test("handleEditCamera", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "/api/stations/1/cameras" && !options) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCameras),
        });
      }
      if (url === "/api/cameras/1" && options.method === "PUT") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 1, name: "Test" }),
        });
      }
      // Return updated cameras after edit
      if (url === "/api/stations/1/cameras" && !options) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([
            { id: 1, name: "Test", stationId: 1, calibrated: true },
            { id: 2, name: "Camera 2", stationId: 1, calibrated: false }
          ]),
        });
      }
    });

    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const camera1 = screen.getByText("Camera 1");
      fireEvent.click(camera1);
    });

    await waitFor(() => {
      const editButton = screen.getByTitle("Edit camera name");
      fireEvent.click(editButton);
    });

    await waitFor(() => {
      const nameInput = screen.getByPlaceholderText("Enter camera name");
      fireEvent.change(nameInput, { target: { value: "Test" } });
    });

    const saveButton = screen.getByTitle("Save changes");
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/cameras/1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Test" }),
      });
      expect(global.alert).toHaveBeenCalledWith("Camera name successfully updated");
    });
  });

  test("validateEmptyName", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const camera1 = screen.getByText("Camera 1");
      fireEvent.click(camera1);
    });

    await waitFor(() => {
      const editButton = screen.getByTitle("Edit camera name");
      fireEvent.click(editButton);
    });

    await waitFor(() => {
      const nameInput = screen.getByPlaceholderText("Enter camera name");
      fireEvent.change(nameInput, { target: { value: "  " } });
    });

    const saveButton = screen.getByTitle("Save changes");
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText("Camera name cannot be empty")).toBeInTheDocument();
      expect(global.fetch).not.toHaveBeenCalledWith("/api/cameras/1", expect.anything());
    });
  });

  test("validateNameLength", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const camera1 = screen.getByText("Camera 1");
      fireEvent.click(camera1);
    });

    await waitFor(() => {
      const editButton = screen.getByTitle("Edit camera name");
      fireEvent.click(editButton);
    });

    await waitFor(() => {
      const nameInput = screen.getByPlaceholderText("Enter camera name");
      const longName = "a".repeat(51); // MAX_NAME_LENGTH is 50
      fireEvent.change(nameInput, { target: { value: longName } });
    });

    const saveButton = screen.getByTitle("Save changes");
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText("Camera name cannot exceed 50 characters")).toBeInTheDocument();
      expect(global.fetch).not.toHaveBeenCalledWith("/api/cameras/1", expect.anything());
    });
  });

  test("validateDuplicateName", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const camera1 = screen.getByText("Camera 1");
      fireEvent.click(camera1);
    });

    await waitFor(() => {
      const editButton = screen.getByTitle("Edit camera name");
      fireEvent.click(editButton);
    });

    await waitFor(() => {
      const nameInput = screen.getByPlaceholderText("Enter camera name");
      fireEvent.change(nameInput, { target: { value: "Camera 2" } });
    });

    const saveButton = screen.getByTitle("Save changes");
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText("A camera with this name already exists")).toBeInTheDocument();
      expect(global.fetch).not.toHaveBeenCalledWith("/api/cameras/1", expect.anything());
    });
  });

  test("noChangeDoesNotSave", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const camera1 = screen.getByText("Camera 1");
      fireEvent.click(camera1);
    });

    await waitFor(() => {
      const editButton = screen.getByTitle("Edit camera name");
      fireEvent.click(editButton);
    });

    // Just save
    const saveButton = screen.getByTitle("Save changes");
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalledWith("/api/cameras/1", expect.anything());
      expect(screen.queryByPlaceholderText("Enter camera name")).not.toBeInTheDocument();
    });
  });

  test("handleEditError", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "/api/stations/1/cameras" && !options) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCameras),
        });
      }
      if (url === "/api/cameras/1" && options.method === "PUT") {
        return Promise.resolve({
          ok: false,
          json: () => Promise.resolve({ message: "Server error" }),
        });
      }
    });

    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const camera1 = screen.getByText("Camera 1");
      fireEvent.click(camera1);
    });

    await waitFor(() => {
      const editButton = screen.getByTitle("Edit camera name");
      fireEvent.click(editButton);
    });

    await waitFor(() => {
      const nameInput = screen.getByPlaceholderText("Enter camera name");
      fireEvent.change(nameInput, { target: { value: "Test" } });
    });

    const saveButton = screen.getByTitle("Save changes");
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith("Failed to update camera name");
    });
  });

  test("noCamerasSectionWhenNoStation", async () => {
    renderCameraManager();

    expect(screen.queryByText("Add Camera")).not.toBeInTheDocument();
    expect(screen.queryByText("Cameras")).not.toBeInTheDocument();
  });

  test("handleDeleteCamera", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "/api/stations/1/cameras" && !options) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCameras),
        });
      }
      if (url === "/api/cameras/1" && options.method === "DELETE") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({}),
        });
      }
      if (url === "/api/stations/1/cameras" && !options) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([mockCameras[1]]),
        });
      }
    });

    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByText("Camera 1")).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByTitle("Remove camera");
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(global.confirm).toHaveBeenCalledWith(
        "Please confirm removal of Camera 1",
      );
      expect(global.fetch).toHaveBeenCalledWith("/api/cameras/1", {
        method: "DELETE",
      });
      expect(global.alert).toHaveBeenCalledWith("Camera successfully removed");
    });
  });

  test("cameraSelection", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByText("Camera 1")).toBeInTheDocument();
    });

    expect(
      screen.queryByText("Currently Selected Camera"),
    ).not.toBeInTheDocument();

    const camera1 = screen.getByText("Camera 1");
    fireEvent.click(camera1);

    await waitFor(() => {
      expect(screen.getByText("Currently Selected Camera")).toBeInTheDocument();
    });
  });

  test("handleCameraFetchError", async () => {
    global.fetch = vi.fn((url) => {
      if (url === "/api/stations/1/cameras") {
        return Promise.resolve({
          ok: false,
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    });

    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(
        screen.getByText("No cameras available for this station"),
      ).toBeInTheDocument();
    });
  });

  test("handleAddCameraError", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "/api/stations/1/cameras" && !options) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCameras),
        });
      }
      if (url === "/api/cameras" && options.method === "POST") {
        return Promise.resolve({
          ok: false,
          json: () => Promise.resolve({ message: "Server error" }),
        });
      }
    });

    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByText("Add Camera")).toBeInTheDocument();
    });

    const addButton = screen.getByText("Add Camera");
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith("Failed to add camera");
    });
  });

  test("handleDeleteCameraError", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "/api/stations/1/cameras" && !options) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCameras),
        });
      }
      if (url === "/api/cameras/1" && options.method === "DELETE") {
        return Promise.resolve({
          ok: false,
          json: () => Promise.resolve({ message: "Server error" }),
        });
      }
    });

    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByText("Camera 1")).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByTitle("Remove camera");
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith(
        "Failed to delete camera: Server error",
      );
    });
  });

  test("resetCameraSelectionOnStationChange", async () => {
    renderCameraManager();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByText("Camera 1")).toBeInTheDocument();
    });

    const camera1 = screen.getByText("Camera 1");
    fireEvent.click(camera1);

    await waitFor(() => {
      expect(screen.getByText("Currently Selected Camera")).toBeInTheDocument();
    });

    fireEvent.change(dropdown, { target: { value: "2" } });

    await waitFor(() => {
      expect(
        screen.queryByText("Currently Selected Camera"),
      ).not.toBeInTheDocument();
    });
  });
});
