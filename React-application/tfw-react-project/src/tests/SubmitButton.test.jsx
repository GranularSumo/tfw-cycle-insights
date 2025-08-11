import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SubmitButton from "../components/SubmitButton/SubmitButton.jsx";

vi.mock("motion/react", () => ({
  motion: { div: ({ children, ...props }) => <div {...props}>{children}</div> },
}));

describe("SubmitButton", () => {
  let submitCalibration;

  beforeEach(() => {
    submitCalibration = vi.fn();
  });

  it("renders Start Calibration button when not submitting and images exist", () => {
    render(
      <SubmitButton
        submitCalibration={submitCalibration}
        isSubmitting={false}
        uploadedImages={[{ id: 1 }]}
      />,
    );

    const button = screen.getByRole("button", { name: /Start Calibration/i });
    expect(button).toBeInTheDocument();
    expect(button).toBeEnabled();
  });

  it("calls submitCalibration on click when enabled", () => {
    render(
      <SubmitButton
        submitCalibration={submitCalibration}
        isSubmitting={false}
        uploadedImages={[{ id: 1 }]}
      />,
    );

    const button = screen.getByRole("button", { name: /Start Calibration/i });
    fireEvent.click(button);
    expect(submitCalibration).toHaveBeenCalledTimes(1);
  });

  it("disables button when no images uploaded", () => {
    render(
      <SubmitButton
        submitCalibration={submitCalibration}
        isSubmitting={false}
        uploadedImages={[]}
      />,
    );
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent(/Start Calibration/i);
  });

  it("disables button and shows spinner when submitting", () => {
    render(
      <SubmitButton
        submitCalibration={submitCalibration}
        isSubmitting={true}
        uploadedImages={[{ id: 1 }]}
      />,
    );

    const button = screen.getByRole("button");
    expect(button).toBeDisabled();

    const spinnerText = screen.getByText(/Calibrating\.\.\./i);
    expect(spinnerText).toBeInTheDocument();

    const spinnerDiv = button.querySelector("div");
    expect(spinnerDiv).toBeInTheDocument();
    expect(spinnerDiv.className).toMatch(/spinner/i);
  });
});
