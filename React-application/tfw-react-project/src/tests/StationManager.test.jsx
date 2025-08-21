import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import StationManager from "../components/Admin/StationManager.jsx";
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

const mockAuthorities = [
  { id: 1, name: "Cardiff" },
  { id: 2, name: "Newport" },
  { id: 3, name: "Swansea" },
];

const mockContextValue = {
  stations: mockStations,
};

// Mock the dropdown filter used in the manager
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
  global.fetch = vi.fn((url) => {
    if (url === "/api/localAuthorities") {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockAuthorities),
      });
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({}),
    });
  });

  global.confirm = vi.fn(() => true);
  global.alert = vi.fn();
});

afterEach(() => {
  vi.resetAllMocks();
});

const renderStationManager = () => {
  return render(
    <StationsContext.Provider value={mockContextValue}>
      <StationManager />
    </StationsContext.Provider>,
  );
};

describe("StationManager Component", () => {
  test("showElements", async () => {
    renderStationManager();
  
    expect(screen.getByText("Station Manager")).toBeInTheDocument();
    expect(screen.getByText("Add New Station")).toBeInTheDocument();
    
    // Form hidden without input
    expect(screen.queryByPlaceholderText("Station Name")).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText("Capacity")).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue("Select Local Authority")).not.toBeInTheDocument();
    
    // Buttons hidden without input
    expect(screen.queryByText("Add")).not.toBeInTheDocument();
    expect(screen.queryByText("Update")).not.toBeInTheDocument();
    expect(screen.queryByText("Delete")).not.toBeInTheDocument();
  });

  test("loadAuthorities", async () => {
    renderStationManager();

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/localAuthorities");
    });

    const addNewButton = screen.getByText("Add New Station");
    fireEvent.click(addNewButton);

    await waitFor(() => {
      expect(screen.getByText("Swansea")).toBeInTheDocument();
    });

    await waitFor(() => {
      const authoritySelect = screen.getByDisplayValue(
        "Select Local Authority",
      );
      const options = authoritySelect.querySelectorAll("option");
      expect(options).toHaveLength(4);
    });
  });

  test("selectStation", async () => {
    renderStationManager();

    await waitFor(() => {
      expect(screen.getByTestId("station-dropdown")).toBeInTheDocument();
    });

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Station Name")).toHaveValue(
        "Cardiff",
      );
      expect(screen.getByPlaceholderText("Capacity")).toHaveValue(50);
    });

    // Visible on station selection
    expect(screen.getByText("Update")).toBeInTheDocument();
    expect(screen.getByText("Delete")).toBeInTheDocument();
    expect(screen.getByText("Clear Selection")).toBeInTheDocument();
  });

  test("showFormWhenAdding", async () => {
    renderStationManager();

    expect(screen.queryByPlaceholderText("Station Name")).not.toBeInTheDocument();
  
    const addNewButton = screen.getByText("Add New Station");
    fireEvent.click(addNewButton);
  
    await waitFor(() => {
      expect(screen.getByPlaceholderText("Station Name")).toHaveValue("");
      expect(screen.getByPlaceholderText("Capacity")).toHaveValue(null);
    });
  
    expect(screen.getByText("Add")).toBeInTheDocument();
    expect(screen.getByText("Cancel")).toBeInTheDocument();
  });

  test("disableAdd", async () => {
    renderStationManager();

    const addNewButton = screen.getByText("Add New Station");
    fireEvent.click(addNewButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Station Name")).toBeInTheDocument();
    });

    const addButton = screen.getByText("Add");
    expect(addButton).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText("Station Name"), {
      target: { value: "Test Station" },
    });

    expect(addButton).toBeDisabled();
  });

  test("enableAdd", async () => {
    renderStationManager();

    const addNewButton = screen.getByText("Add New Station");
    fireEvent.click(addNewButton);

    await waitFor(() => {
      expect(screen.getByText("Cardiff")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("Station Name"), {
      target: { value: "Test" },
    });
    fireEvent.change(screen.getByPlaceholderText("Capacity"), {
      target: { value: "10" },
    });
    fireEvent.change(screen.getByDisplayValue("Select Local Authority"), {
      target: { value: "1" },
    });

    await waitFor(() => {
      expect(screen.getByText("Add")).not.toBeDisabled();
    });
  });

  test("preventDuplicates", async () => {
    renderStationManager();

    const addNewButton = screen.getByText("Add New Station");
    fireEvent.click(addNewButton);

    await waitFor(() => {
      expect(screen.getByText("Cardiff")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("Station Name"), {
      target: { value: "Cardiff" },
    });
    fireEvent.change(screen.getByPlaceholderText("Capacity"), {
      target: { value: "100" },
    });
    fireEvent.change(screen.getByDisplayValue("Select Local Authority"), {
      target: { value: "1" },
    });

    await waitFor(() => {
      expect(screen.getByText("Add")).toBeDisabled();
    });
  });

  test("enableUpdate", async () => {
    renderStationManager();

    await waitFor(() => {
      expect(screen.getByTestId("station-dropdown")).toBeInTheDocument();
    });

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Station Name")).toHaveValue(
        "Cardiff",
      );
    });

    expect(screen.getByText("Update")).toBeDisabled();

    const nameInput = screen.getByPlaceholderText("Station Name");
    fireEvent.change(nameInput, {
      target: { value: "Test" },
    });

    await waitFor(() => {
      expect(screen.getByText("Update")).not.toBeDisabled();
    });
  });

  test("handleAdd", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "/api/localAuthorities") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockAuthorities),
        });
      }
      if (
        url === "/api/stations" &&
        options.method === "POST"
      ) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 3, name: "Test" }),
        });
      }
    });

    renderStationManager();

    const addNewButton = screen.getByText("Add New Station");
    fireEvent.click(addNewButton);

    await waitFor(() => {
      expect(screen.getByText("Cardiff")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("Station Name"), {
      target: { value: "Test" },
    });
    fireEvent.change(screen.getByPlaceholderText("Capacity"), {
      target: { value: "10" },
    });
    fireEvent.change(screen.getByDisplayValue("Select Local Authority"), {
      target: { value: "1" },
    });

    const addButton = screen.getByText("Add");
    await waitFor(() => {
      expect(addButton).not.toBeDisabled();
    });

    fireEvent.click(addButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/stations",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Test",
            capacity: 10,
            localAuthorityId: 1,
          }),
        },
      );
      expect(global.alert).toHaveBeenCalledWith("Test successfully added");
    });
  });

  test("cancelAdd", async () => {
    renderStationManager();
  
    const addNewButton = screen.getByText("Add New Station");
    fireEvent.click(addNewButton);
  
    expect(screen.getByPlaceholderText("Station Name")).toBeInTheDocument();
    expect(screen.getByText("Cancel")).toBeInTheDocument();
  
    fireEvent.click(screen.getByText("Cancel"));
  
    await waitFor(() => {
      expect(screen.queryByPlaceholderText("Station Name")).not.toBeInTheDocument();
      expect(screen.queryByText("Cancel")).not.toBeInTheDocument();
    });
    
    expect(screen.getByText("Add New Station")).not.toBeDisabled();
  });

  test("handleUpdate", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "/api/localAuthorities") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockAuthorities),
        });
      }
      if (
        url === "/api/stations/1" &&
        options.method === "PUT"
      ) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 1, name: "New Cardiff" }),
        });
      }
    });

    renderStationManager();

    await waitFor(() => {
      expect(screen.getByTestId("station-dropdown")).toBeInTheDocument();
    });

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Station Name")).toHaveValue(
        "Cardiff",
      );
    });

    fireEvent.change(screen.getByPlaceholderText("Station Name"), {
      target: { value: "New Cardiff" },
    });

    const updateButton = screen.getByText("Update");
    await waitFor(() => {
      expect(updateButton).not.toBeDisabled();
    });

    fireEvent.click(updateButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/stations/1",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "New Cardiff",
            capacity: 50,
            localAuthorityId: 1,
          }),
        },
      );
      expect(global.alert).toHaveBeenCalledWith(
        "New Cardiff successfully updated",
      );
    });
  });

  test("handleDelete", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "/api/localAuthorities") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockAuthorities),
        });
      }
      if (
        url === "/api/stations/1" &&
        options.method === "DELETE"
      ) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({}),
        });
      }
    });

    renderStationManager();

    await waitFor(() => {
      expect(screen.getByTestId("station-dropdown")).toBeInTheDocument();
    });

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Station Name")).toHaveValue(
        "Cardiff",
      );
    });

    const deleteButton = screen.getByText("Delete");
    expect(deleteButton).not.toBeDisabled();
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(global.confirm).toHaveBeenCalledWith(
        'Please confirm removal of "Cardiff"',
      );
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/stations/1",
        {
          method: "DELETE",
        },
      );
      expect(global.alert).toHaveBeenCalledWith("Cardiff successfully removed");
    });
  });

  test("disableDeleteOnStart", () => {
    renderStationManager();

    const deleteButton = screen.queryByText("Delete");
    expect(deleteButton).not.toBeInTheDocument();
  });

  test("clearSelection", async () => {
    renderStationManager();
  
    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });
  
    await waitFor(() => {
      expect(screen.getByPlaceholderText("Station Name")).toHaveValue("Cardiff");
    });
  
    fireEvent.click(screen.getByText("Clear Selection"));
  
    await waitFor(() => {
      expect(screen.queryByPlaceholderText("Station Name")).not.toBeInTheDocument();
    });
  });

  test("validateCapacity", async () => {
    renderStationManager();

    const addNewButton = screen.getByText("Add New Station");
    fireEvent.click(addNewButton);

    await waitFor(() => {
      expect(screen.getByText("Cardiff")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("Station Name"), {
      target: { value: "Test" },
    });
    fireEvent.change(screen.getByPlaceholderText("Capacity"), {
      target: { value: "-10" },
    });
    fireEvent.change(screen.getByDisplayValue("Select Local Authority"), {
      target: { value: "1" },
    });

    expect(screen.getByText("Add")).toBeDisabled();
  });

  test("handleApiErrors", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "/api/localAuthorities") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockAuthorities),
        });
      }
      if (
        url === "/api/stations" &&
        options.method === "POST"
      ) {
        return Promise.resolve({
          ok: false,
          json: () => Promise.resolve({ message: "Server error" }),
        });
      }
    });

    renderStationManager();

    const addNewButton = screen.getByText("Add New Station");
    fireEvent.click(addNewButton);

    await waitFor(() => {
      expect(screen.getByText("Cardiff")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("Station Name"), {
      target: { value: "Test" },
    });
    fireEvent.change(screen.getByPlaceholderText("Capacity"), {
      target: { value: "10" },
    });
    fireEvent.change(screen.getByDisplayValue("Select Local Authority"), {
      target: { value: "1" },
    });

    const addButton = screen.getByText("Add");
    await waitFor(() => {
      expect(addButton).not.toBeDisabled();
    });

    fireEvent.click(addButton);

    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith("Failed to add");
    });
  });
});
