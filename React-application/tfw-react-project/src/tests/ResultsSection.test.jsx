import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import ResultsSection from "../components/ResultsSection/ResultsSection.jsx";

describe("ResultsSection", () => {
  it("renders null when calibrationResults is falsy", () => {
    const { container } = render(<ResultsSection calibrationResults={null} />);
    expect(container.firstChild).toBeNull();
  });

  it("displays counts and accuracy without status when exactMatches equals totalImages", () => {
    const results = {
      exactMatches: 5,
      totalImages: 5,
      countAccuracy: 1.0,
      difference: 0,
    };
    render(<ResultsSection calibrationResults={results} />);

    const countsPara = screen.getByText(/images were identified correctly\./i);
    expect(countsPara).toBeInTheDocument();
    expect(countsPara.textContent).toMatch(
      /5\s*of\s*5\s*images were identified correctly\./,
    );

    expect(screen.getByText(/1\.0%/)).toBeInTheDocument();

    expect(screen.queryByText(/This camera/)).toBeNull();
    expect(screen.queryByText(/Counts are fluctuating/)).toBeNull();
  });

  it("shows under-reported status when difference is negative", () => {
    const results = {
      exactMatches: 3,
      totalImages: 5,
      countAccuracy: 0.6,
      difference: -2,
    };
    render(<ResultsSection calibrationResults={results} />);

    expect(
      screen.getByText(/This camera under-reported by 2 bikes\./i),
    ).toBeInTheDocument();
    expect(screen.getByText(/0\.6%/)).toBeInTheDocument();
  });

  it("shows over-reported status when difference is positive", () => {
    const results = {
      exactMatches: 6,
      totalImages: 5,
      countAccuracy: 1.2,
      difference: 1,
    };
    render(<ResultsSection calibrationResults={results} />);

    expect(
      screen.getByText(/This camera over-reported by 1 bike\./i),
    ).toBeInTheDocument();
    expect(screen.getByText(/1\.2%/)).toBeInTheDocument();
  });

  it("shows fluctuating status when difference is zero but exactMatches differs", () => {
    const results = {
      exactMatches: 3,
      totalImages: 5,
      countAccuracy: 0.6,
      difference: 0,
    };
    render(<ResultsSection calibrationResults={results} />);

    expect(
      screen.getByText(/Counts are fluctuating between images\./i),
    ).toBeInTheDocument();
    expect(screen.getByText(/0\.6%/)).toBeInTheDocument();
  });
});
