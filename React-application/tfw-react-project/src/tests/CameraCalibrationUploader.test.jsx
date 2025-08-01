import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import CameraCalibrationUploader from "../components/CameraCalibration/CameraCalibrationUploader.jsx";

vi.mock("motion/react", () => ({
  AnimatePresence: ({ children }) => <>{children}</>,
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
  },
}));

vi.mock("../components/FileUploadArea/FileUploadArea.jsx", () => ({
  default: ({ maxImages, uploadedCount, onImageAdded }) => (
    <button
      data-testid="add-image"
      onClick={() =>
        onImageAdded({
          file: new File(["dummy"], "test.jpg"),
          referenceValue: "3",
        })
      }
    >
      Add Image
    </button>
  ),
}));

vi.mock("../components/ImageSection/ImageSection.jsx", () => ({
  default: ({ images, setImages }) => (
    <div data-testid="image-section">Images: {images.length}</div>
  ),
}));

vi.mock("../components/SubmitButton/SubmitButton.jsx", () => ({
  default: ({ submitCalibration, isSubmitting }) => (
    <button
      data-testid="submit-button"
      onClick={submitCalibration}
      disabled={isSubmitting}
    >
      Submit
    </button>
  ),
}));

vi.mock("../components/ResultsSection/ResultsSection.jsx", () => ({
  default: ({ calibrationResults }) => (
    <div data-testid="results-section">
      {JSON.stringify(calibrationResults)}
    </div>
  ),
}));

beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("CameraCalibrationUploader", () => {
  const mockOnCalibrationComplete = vi.fn();

  beforeEach(() => {
    mockOnCalibrationComplete.mockClear();
  });

  it("renders header and upload button", () => {
    render(
      <CameraCalibrationUploader
        selectedCamera="cam1"
        onCalibrationComplete={mockOnCalibrationComplete}
      />,
    );
    expect(screen.getByText("Camera Calibration")).toBeInTheDocument();
    expect(screen.getByTestId("add-image")).toBeInTheDocument();
  });

  it("scrolls file upload into view on first image add", () => {
    render(
      <CameraCalibrationUploader
        selectedCamera="cam1"
        onCalibrationComplete={mockOnCalibrationComplete}
      />,
    );
    fireEvent.click(screen.getByTestId("add-image"));
    expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("submits calibration and displays results", async () => {
    const fakeResponse = { foo: "bar" };
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => fakeResponse,
    });

    render(
      <CameraCalibrationUploader
        selectedCamera="cam1"
        onCalibrationComplete={mockOnCalibrationComplete}
      />,
    );
    fireEvent.click(screen.getByTestId("add-image"));
    fireEvent.click(screen.getByTestId("submit-button"));

    await waitFor(() =>
      expect(screen.getByTestId("results-section")).toHaveTextContent(
        JSON.stringify(fakeResponse),
      ),
    );
    expect(global.fetch).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText("Close"));
    expect(mockOnCalibrationComplete).toHaveBeenCalled();
  });

  it("alerts on calibration failure", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({ ok: false });
    vi.spyOn(window, "alert").mockImplementation(() => {});

    render(
      <CameraCalibrationUploader
        selectedCamera="cam1"
        onCalibrationComplete={mockOnCalibrationComplete}
      />,
    );
    fireEvent.click(screen.getByTestId("add-image"));
    fireEvent.click(screen.getByTestId("submit-button"));

    await waitFor(() =>
      expect(window.alert).toHaveBeenCalledWith(
        "Calibration failed. Please try again.",
      ),
    );
  });
});
