import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ImageCard from "../components/ImageCard/ImageCard.jsx";

describe("ImageCard", () => {
  const mockImage = {
    id: 42,
    preview: "http://example.com/image.png",
    name: "test-image.png",
    referenceValue: "5",
  };

  it("renders image with correct src and alt", () => {
    render(
      <ImageCard
        image={mockImage}
        onRemove={vi.fn()}
        onReferenceChange={vi.fn()}
      />,
    );

    const img = screen.getByRole("img", { name: mockImage.name });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", mockImage.preview);
    expect(img).toHaveAttribute("alt", mockImage.name);
  });

  it("calls onRemove with image id when remove button is clicked", () => {
    const handleRemove = vi.fn();
    render(
      <ImageCard
        image={mockImage}
        onRemove={handleRemove}
        onReferenceChange={vi.fn()}
      />,
    );

    const removeButton = screen.getByRole("button", { name: "×" });
    fireEvent.click(removeButton);

    expect(handleRemove).toHaveBeenCalledTimes(1);
    expect(handleRemove).toHaveBeenCalledWith(mockImage.id);
  });

  it("displays the reference input with the correct initial value", () => {
    render(
      <ImageCard
        image={mockImage}
        onRemove={vi.fn()}
        onReferenceChange={vi.fn()}
      />,
    );

    const input = screen.getByPlaceholderText("Enter count");
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue(Number(mockImage.referenceValue));
  });
});
