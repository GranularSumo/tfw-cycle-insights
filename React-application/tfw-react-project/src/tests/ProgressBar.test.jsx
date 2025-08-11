import React from "react";
import { render, screen, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import ProgressBar from "../components/ProgressBar/ProgressBar.jsx";

vi.mock("motion/react", () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
  },
}));

describe("ProgressBar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-08-01T00:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("renders empty step and time text when isVisible is false", () => {
    render(
      <ProgressBar isVisible={false} totalImages={3} onComplete={vi.fn()} />,
    );
    expect(screen.queryByText(/calibration/i)).toBeNull();
    expect(screen.queryByText(/remaining/i)).toBeNull();
  });

  it("advances progress and updates step text over time when visible", () => {
    render(
      <ProgressBar isVisible={true} totalImages={2} onComplete={vi.fn()} />,
    );
    expect(
      screen.getByText(/Initializing calibration.../i),
    ).toBeInTheDocument();

    act(() => {
      const totalEstimatedTime = 36 * 2 * 2.0 * 1000;
      vi.advanceTimersByTime(totalEstimatedTime * 0.2);
    });
    expect(
      screen.getByText(/Checking for optimal image size.../i),
    ).toBeInTheDocument();

    act(() => {
      const totalEstimatedTime = 36 * 2 * 2.0 * 1000;
      vi.advanceTimersByTime(totalEstimatedTime * 0.3);
    });
    expect(
      screen.getByText(/Adjusting confidence thresholds.../i),
    ).toBeInTheDocument();
  });

  it("calls onComplete after hiding when progress > 0", () => {
    const handleComplete = vi.fn();
    const { rerender } = render(
      <ProgressBar
        isVisible={true}
        totalImages={1}
        onComplete={handleComplete}
      />,
    );

    act(() => vi.advanceTimersByTime(1000));

    rerender(
      <ProgressBar
        isVisible={false}
        totalImages={1}
        onComplete={handleComplete}
      />,
    );

    expect(screen.getByText(/Calibration complete!/i)).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(500));
    expect(handleComplete).toHaveBeenCalled();
  });
});
