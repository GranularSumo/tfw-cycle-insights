import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import ImageSection from "../components/ImageSection/ImageSection.jsx";

vi.mock("motion/react", () => ({
  AnimatePresence: ({ children }) => <>{children}</>,
  motion: { div: ({ children, ...props }) => <div {...props}>{children}</div> },
}));

vi.mock("../components/ImageCard/ImageCard.jsx", () => ({
  default: ({ image, onRemove, onReferenceChange }) => (
    <div data-testid={`card-${image.id}`}>
      <button onClick={() => onRemove(image.id)}>remove</button>
      <input
        data-testid={`input-${image.id}`}
        type="number"
        value={image.referenceValue}
        onChange={onReferenceChange}
      />
    </div>
  ),
}));

describe("ImageSection", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    URL.revokeObjectURL = vi.fn();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("renders null when no images", () => {
    const { container } = render(
      <ImageSection images={[]} setImages={vi.fn()} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders ImageCard for each image", () => {
    const mockImages = [
      { id: 1, preview: "url1", name: "img1", referenceValue: "0" },
      { id: 2, preview: "url2", name: "img2", referenceValue: "1" },
    ];
    render(<ImageSection images={mockImages} setImages={vi.fn()} />);

    mockImages.forEach((img) => {
      expect(screen.getByTestId(`card-${img.id}`)).toBeInTheDocument();
    });
  });

  it("calls setImages to remove image after timeout when remove is clicked", async () => {
    const mockImages = [
      { id: 1, preview: "url1", name: "img1", referenceValue: "0" },
      { id: 2, preview: "url2", name: "img2", referenceValue: "1" },
    ];
    const setImages = vi.fn();
    render(<ImageSection images={mockImages} setImages={setImages} />);

    fireEvent.click(screen.getByTestId("card-1").querySelector("button"));

    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(setImages).toHaveBeenCalled();
    const firstArg = setImages.mock.calls[0][0];
    expect(typeof firstArg).toBe("function");

    const updated = firstArg(mockImages);
    expect(updated).toEqual([mockImages[1]]);
  });

  it("updates referenceValue when input changes", () => {
    const mockImages = [
      { id: 3, preview: "url3", name: "img3", referenceValue: "2" },
    ];
    const setImages = vi.fn();
    render(<ImageSection images={mockImages} setImages={setImages} />);

    const input = screen.getByTestId("input-3");
    fireEvent.change(input, { target: { value: "5" } });

    expect(setImages).toHaveBeenCalledTimes(1);
    const updateFn = setImages.mock.calls[0][0];
    const updatedList = updateFn(mockImages);
    expect(updatedList[0].referenceValue).toBe("5");
  });
});
