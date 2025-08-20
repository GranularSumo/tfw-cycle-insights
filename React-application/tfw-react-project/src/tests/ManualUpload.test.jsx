import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import ManualDetection from "../components/Admin/ManualUpload.jsx";
import { StationsContext } from "../contexts/StationsContext.js";

const mockStations = [
  {
    id: 1,
    name: "Cardiff Central",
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
    calibrated: true,
    stationId: 1,
  },
  {
    id: 2,
    name: "Camera 2",
    calibrated: false,
    stationId: 1,
  },
];

const mockContextValue = {
  stations: mockStations,
};

// Mock dropdown filter
vi.mock("../components/DropdownFilter/DropdownFilter", () => ({
  default: ({ options, onSelect, selectedOption }) => (
    <select
      data-testid="station-dropdown"
      value={selectedOption?.id || ""}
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

// Mock file upload area
vi.mock("../components/FileUploadArea/FileUploadArea", () => ({
  default: ({ onImageAdded }) => (
    <div data-testid="file-upload-area">
      <div>Drop files here or click to browse</div>
      <button
        data-testid="mock-upload-button"
        onClick={() => {
          const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
          const mockImageData = {
            file: mockFile,
            name: 'test.jpg',
            preview: 'blob:test-url'
          };
          onImageAdded(mockImageData);
        }}
      >
        Browse Files
      </button>
    </div>
  ),
}));

// Mock motion
vi.mock("motion/react", () => ({
  AnimatePresence: ({ children }) => <div>{children}</div>,
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
  },
}));

global.URL = {
  revokeObjectURL: vi.fn(),
};

beforeEach(() => {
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
    if (url === "/api/uploadImage") {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ count: 3 }),
      });
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({}),
    });
  });

  global.alert = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  vi.resetAllMocks();
});

const renderManualDetection = () => {
  return render(
    <StationsContext.Provider value={mockContextValue}>
      <ManualDetection />
    </StationsContext.Provider>,
  );
};

describe("ManualUpload Component", () => {
  test("showElements", () => {
    renderManualDetection();

    expect(screen.getByText("Manual Detection")).toBeInTheDocument();
    expect(screen.getByText("Select Station")).toBeInTheDocument();
    expect(screen.getByText("Choose where this image was taken")).toBeInTheDocument();
    expect(screen.getByTestId("station-dropdown")).toBeInTheDocument();
  });

  test("showEntryMode", async () => {
    renderManualDetection();
  
    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });
  
    await waitFor(() => {
      expect(screen.getByText("Choose Entry Method")).toBeInTheDocument();
      expect(screen.getByText("Image Detection")).toBeInTheDocument();
      expect(screen.getByText("Manual Count")).toBeInTheDocument();
    });
  });

  test("selectManualCount", async () => {
    renderManualDetection();
  
    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });
  
    await waitFor(() => {
      const manualCountBtn = screen.getByText("Manual Count");
      fireEvent.click(manualCountBtn);
    });
  
    await waitFor(() => {
      expect(screen.getByText("Manual Count Entry")).toBeInTheDocument();
      expect(screen.getByText("Bicycle Count *")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("Enter the number of bicycles")).toBeInTheDocument();
      expect(screen.getByText("Submit Count")).toBeInTheDocument();
    });
  });

  test("submitManualCount", async () => {
    global.fetch = vi.fn((url) => {
      if (url === "/api/stations/1/cameras") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCameras),
        });
      }
      if (url === "/api/manual-count") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ 
            stationId: 1,
            cameraId: 1,
            count: 5,
            timestamp: "2024-01-01T12:00:00"
          }),
        });
      }
    });
  
    renderManualDetection();
  
    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });
  
    await waitFor(() => {
      const manualCountBtn = screen.getByText("Manual Count");
      fireEvent.click(manualCountBtn);
    });
  
    const countInput = screen.getByPlaceholderText("Enter the number of bicycles");
    fireEvent.change(countInput, { target: { value: "2" } });
  
    const submitBtn = screen.getByText("Submit Count");
    fireEvent.click(submitBtn);
  
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/manual-count", expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: expect.stringContaining('"count":2'),
      }));
    });
  
    await waitFor(() => {
      expect(screen.getByText("Manual Entry Submitted")).toBeInTheDocument();
      expect(screen.getByText("2 bicycles")).toBeInTheDocument();
    });
  });

  test("cancelManualEntry", async () => {
    renderManualDetection();
  
    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });
  
    await waitFor(() => {
      const manualCountBtn = screen.getByText("Manual Count");
      fireEvent.click(manualCountBtn);
    });
  
    expect(screen.getByText("Manual Count Entry")).toBeInTheDocument();
  
    const cancelBtn = screen.getByText("Cancel");
    fireEvent.click(cancelBtn);
  
    await waitFor(() => {
      expect(screen.queryByText("Manual Count Entry")).not.toBeInTheDocument();
      expect(screen.getByText("Choose Entry Method")).toBeInTheDocument();
    });
  });

  test("selectCameraInManualMode", async () => {
    renderManualDetection();
  
    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });
  
    await waitFor(() => {
      const manualCountBtn = screen.getByText("Manual Count");
      fireEvent.click(manualCountBtn);
    });
  
    const cameraSelect = screen.getByDisplayValue("Use default (first available camera)");
    expect(cameraSelect).toBeInTheDocument();
    
    expect(screen.getByText(/Will use "Camera 1" as the default camera/)).toBeInTheDocument();
    fireEvent.change(cameraSelect, { target: { value: "1" } });
    
    expect(screen.getByText("Specific camera selected for this count")).toBeInTheDocument();
  });

  test("selectStation", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/stations/1/cameras");
    });

    await waitFor(() => {
      expect(screen.getByText("Choose Entry Method")).toBeInTheDocument();
      expect(screen.getByText("Image Detection")).toBeInTheDocument();
      expect(screen.getByText("Manual Count")).toBeInTheDocument();
    });
  });

  test("showNoCamerasMessage", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "2" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      expect(screen.getByText("No cameras available for this station")).toBeInTheDocument();
    });
  });

  test("selectCamera", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(screen.getByText("Choose Entry Method")).toBeInTheDocument();
    });

    const imageDetectionBtn = screen.getByText("Image Detection");
    fireEvent.click(imageDetectionBtn);

    await waitFor(() => {
      expect(screen.getByText("Camera 1")).toBeInTheDocument();
    });

    const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
    fireEvent.click(cameraCard);

    await waitFor(() => {
      expect(cameraCard).toHaveClass("selected");
      expect(screen.getByText("Upload Image")).toBeInTheDocument();
      expect(screen.getByTestId("file-upload-area")).toBeInTheDocument();
    });
  });

  test("showCameraStatus", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      expect(screen.getByText("Calibrated")).toBeInTheDocument();
      expect(screen.getByText("Not Calibrated")).toBeInTheDocument();
    });
  });

  test("uploadImage", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      expect(screen.getByText("Camera 1")).toBeInTheDocument();
    });

    const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
    fireEvent.click(cameraCard);

    await waitFor(() => {
      expect(screen.getByTestId("file-upload-area")).toBeInTheDocument();
    });

    const uploadButton = screen.getByTestId("mock-upload-button");
    fireEvent.click(uploadButton);

    await waitFor(() => {
      expect(screen.getByText("test.jpg")).toBeInTheDocument();
      expect(screen.getByText("Reference Value (Optional)")).toBeInTheDocument();
      expect(screen.getByText("Run Detection")).toBeInTheDocument();
      expect(screen.getByText("Remove")).toBeInTheDocument();
    });
  });

  test("enterReferenceValue", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
      fireEvent.click(cameraCard);
    });

    await waitFor(() => {
      const uploadButton = screen.getByTestId("mock-upload-button");
      fireEvent.click(uploadButton);
    });

    await waitFor(() => {
      const referenceInput = screen.getByPlaceholderText("Actual bicycle count");
      fireEvent.change(referenceInput, { target: { value: "5" } });
      expect(referenceInput).toHaveValue(5);
    });
  });

  test("runDetection", async () => {
    global.fetch = vi.fn((url) => {
      if (url === "/api/stations/1/cameras") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCameras),
        });
      }
      if (url === "/api/uploadImage") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ count: 3 }),
        });
      }
    });

    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
      fireEvent.click(cameraCard);
    });

    await waitFor(() => {
      const uploadButton = screen.getByTestId("mock-upload-button");
      fireEvent.click(uploadButton);
    });

    await waitFor(() => {
      const detectButton = screen.getByText("Run Detection");
      fireEvent.click(detectButton);
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/uploadImage", expect.objectContaining({
        method: "POST",
        body: expect.any(FormData),
      }));
    });

    await waitFor(() => {
      expect(screen.getByText("Detection Results")).toBeInTheDocument();
      expect(screen.getByText("3 bicycles")).toBeInTheDocument();
    });
  });

  test("showDetectionResults", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
      fireEvent.click(cameraCard);
    });

    await waitFor(() => {
      const uploadButton = screen.getByTestId("mock-upload-button");
      fireEvent.click(uploadButton);
    });

    await waitFor(() => {
      const referenceInput = screen.getByPlaceholderText("Actual bicycle count");
      fireEvent.change(referenceInput, { target: { value: "3" } });
    });

    await waitFor(() => {
      const detectButton = screen.getByText("Run Detection");
      fireEvent.click(detectButton);
    });

    await waitFor(() => {
      expect(screen.getByText("Detection Results")).toBeInTheDocument();
      expect(screen.getByText("3 bicycles")).toBeInTheDocument();
      expect(screen.getByText("✅ Exact Match")).toBeInTheDocument();
      
      expect(screen.getByText("Station:")).toBeInTheDocument();
      expect(screen.getByText("Camera:")).toBeInTheDocument();
      expect(screen.getByText("Detected Count:")).toBeInTheDocument();
      expect(screen.getByText("Reference Count:")).toBeInTheDocument();
      expect(screen.getByText("Accuracy:")).toBeInTheDocument();
    });
  });

  test("showAccuracyMismatch", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
      fireEvent.click(cameraCard);
    });

    await waitFor(() => {
      const uploadButton = screen.getByTestId("mock-upload-button");
      fireEvent.click(uploadButton);
    });

    await waitFor(() => {
      const referenceInput = screen.getByPlaceholderText("Actual bicycle count");
      fireEvent.change(referenceInput, { target: { value: "5" } });
    });

    await waitFor(() => {
      const detectButton = screen.getByText("Run Detection");
      fireEvent.click(detectButton);
    });

    await waitFor(() => {
      expect(screen.getByText("⚠️ Difference of 2")).toBeInTheDocument();
    });
  });

  test("removeImage", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
      fireEvent.click(cameraCard);
    });

    await waitFor(() => {
      const uploadButton = screen.getByTestId("mock-upload-button");
      fireEvent.click(uploadButton);
    });

    await waitFor(() => {
      expect(screen.getByText("test.jpg")).toBeInTheDocument();
    });

    const removeButton = screen.getByText("Remove");
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(screen.queryByText("test.jpg")).not.toBeInTheDocument();
      expect(screen.getByTestId("file-upload-area")).toBeInTheDocument();
    });
  });

  test("newDetection", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
      fireEvent.click(cameraCard);
    });

    await waitFor(() => {
      const uploadButton = screen.getByTestId("mock-upload-button");
      fireEvent.click(uploadButton);
    });

    await waitFor(() => {
      const detectButton = screen.getByText("Run Detection");
      fireEvent.click(detectButton);
    });

    await waitFor(() => {
      expect(screen.getByText("Detection Results")).toBeInTheDocument();
    });

    const newDetectionButton = screen.getByText("New Entry");
    fireEvent.click(newDetectionButton);

    await waitFor(() => {
      expect(screen.queryByText("Detection Results")).not.toBeInTheDocument();
    });
  });

  test("disableSubmit", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
      fireEvent.click(cameraCard);
    });

    await waitFor(() => {
      expect(screen.getByTestId("file-upload-area")).toBeInTheDocument();
    });

    // No image provided
    expect(screen.queryByText("Run Detection")).not.toBeInTheDocument();
  });

  test("handleDetectionError", async () => {
    global.fetch = vi.fn((url) => {
      if (url === "/api/stations/1/cameras") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCameras),
        });
      }
      if (url === "/api/uploadImage") {
        return Promise.resolve({
          ok: false,
        });
      }
    });

    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
      fireEvent.click(cameraCard);
    });

    await waitFor(() => {
      const uploadButton = screen.getByTestId("mock-upload-button");
      fireEvent.click(uploadButton);
    });

    await waitFor(() => {
      const detectButton = screen.getByText("Run Detection");
      fireEvent.click(detectButton);
    });

    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith("Detection failed. Please try again.");
    });
  });

  test("handleCameraError", async () => {
    global.fetch = vi.fn((url) => {
      if (url === "/api/stations/1/cameras") {
        return Promise.resolve({
          ok: false,
        });
      }
    });

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith("Failed to fetch cameras");
    });

    consoleSpy.mockRestore();
  });

  test("clearCamerasOnStationChange", async () => {
    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      expect(screen.getByText("Camera 1")).toBeInTheDocument();
    });

    fireEvent.change(dropdown, { target: { value: "2" } });

    // Camera 1 should not be at another station
    await waitFor(() => {
      expect(screen.queryByText("Camera 1")).not.toBeInTheDocument();
    });
  });

  test("showProcessing", async () => {

    global.fetch = vi.fn((url) => {
      if (url === "/api/stations/1/cameras") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCameras),
        });
      }
      if (url === "/api/uploadImage") {
        return new Promise(resolve => {
          setTimeout(() => {
            resolve({
              ok: true,
              json: () => Promise.resolve({ count: 3 }),
            });
          }, 100);
        });
      }
    });

    renderManualDetection();

    const dropdown = screen.getByTestId("station-dropdown");
    fireEvent.change(dropdown, { target: { value: "1" } });

    await waitFor(() => {
      const imageDetectionBtn = screen.getByText("Image Detection");
      fireEvent.click(imageDetectionBtn);
    });

    await waitFor(() => {
      const cameraCard = screen.getByText("Camera 1").closest('.camera-card');
      fireEvent.click(cameraCard);
    });

    await waitFor(() => {
      const uploadButton = screen.getByTestId("mock-upload-button");
      fireEvent.click(uploadButton);
    });

    const detectButton = screen.getByText("Run Detection");
    fireEvent.click(detectButton);

    expect(screen.getByText("Processing...")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Detection Results")).toBeInTheDocument();
    });
  });
});