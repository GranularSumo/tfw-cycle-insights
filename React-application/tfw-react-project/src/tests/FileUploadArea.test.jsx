import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import FileUploadArea from "../components/FileUploadArea/FileUploadArea.jsx";

vi.mock("compressorjs", () => ({
  default: vi.fn().mockImplementation((file, options) => {
    setTimeout(() => options.success(file), 0);
  }),
}));

describe("FileUploadArea", () => {
  const originalCreateObjectURL = URL.createObjectURL;

  beforeAll(() => {
    URL.createObjectURL = vi.fn((file) => `mock-url-${file.name}`);
  });

  afterAll(() => {
    URL.createObjectURL = originalCreateObjectURL;
  });

  it("renders drop zone when uploadedCount < maxImages", () => {
    const { container } = render(
      <FileUploadArea maxImages={3} uploadedCount={1} onImageAdded={vi.fn()} />,
    );
    expect(container.querySelector("div")).toBeTruthy();
    expect(screen.getByText(/Choose images/i)).toBeInTheDocument();
  });

  it("renders null when uploadedCount >= maxImages", () => {
    const { container } = render(
      <FileUploadArea maxImages={2} uploadedCount={2} onImageAdded={vi.fn()} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("calls onImageAdded for each valid file via input change", async () => {
    const handleImageAdded = vi.fn();
    const { container } = render(
      <FileUploadArea
        maxImages={5}
        uploadedCount={0}
        onImageAdded={handleImageAdded}
      />,
    );

    const fileInput = container.querySelector('input[type="file"]');

    const fileA = new File([new ArrayBuffer(1e5)], "a.png", {
      type: "image/png",
    });
    const fileB = new File([new ArrayBuffer(1e5)], "b.jpg", {
      type: "image/jpeg",
    });

    fireEvent.change(fileInput, { target: { files: [fileA, fileB] } });

    await waitFor(() => {
      expect(handleImageAdded).toHaveBeenCalledTimes(2);
    });

    handleImageAdded.mock.calls.forEach(([imageObj], idx) => {
      const file = idx === 0 ? fileA : fileB;
      expect(imageObj).toMatchObject({
        file,
        name: file.name,
        preview: `mock-url-${file.name}`,
        referenceValue: "",
      });
      expect(typeof imageObj.id).toBe("number");
    });
  });

  it("calls onImageAdded via drag and drop", async () => {
    const handleImageAdded = vi.fn();
    render(
      <FileUploadArea
        maxImages={3}
        uploadedCount={0}
        onImageAdded={handleImageAdded}
      />,
    );

    const dropZone = screen.getByText(/Choose images/i).closest("div");
    const fileC = new File([new ArrayBuffer(1e5)], "c.png", {
      type: "image/png",
    });

    fireEvent.dragOver(dropZone);
    fireEvent.drop(dropZone, { dataTransfer: { files: [fileC] } });

    await waitFor(() => {
      expect(handleImageAdded).toHaveBeenCalledTimes(1);
      expect(handleImageAdded).toHaveBeenCalledWith(
        expect.objectContaining({ name: "c.png" }),
      );
    });
  });
});
