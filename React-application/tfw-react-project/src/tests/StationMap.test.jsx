import React from "react";
import { render, waitFor, act, cleanup } from "@testing-library/react";
import StationMap from "../components/StationMap/StationMap.jsx";
import { StationsContext } from "../contexts/StationsContext";
import { vi } from "vitest";

// Mock the useOverviewStream hook
vi.mock("../hooks/useOverviewStream.jsx", () => ({
  useOverviewStream: vi.fn()
}));

import { useOverviewStream } from "../hooks/useOverviewStream.jsx";

const setOptionMock = vi.fn();
const onMock = vi.fn();
const disposeMock = vi.fn();
const getOptionMock = vi.fn();
vi.mock("echarts", () => ({
  init: vi.fn(() => ({
    setOption: setOptionMock,
    on: onMock,
    dispose: disposeMock,
    getOption: getOptionMock,
  })),
  registerMap: vi.fn(),
}));

const navigateMock = vi.fn();
vi.mock("react-router-dom", () => ({
  useNavigate: () => navigateMock,
}));

vi.mock("./StationMap.css", () => ({}));

const renderWithStations = (stations) => {
  return render(
    <StationsContext.Provider value={{ stations }}>
      <StationMap />
    </StationsContext.Provider>,
  );
};

describe("StationMap", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
    // Set default mock for useOverviewStream
    useOverviewStream.mockReturnValue({
      stationData: new Map(),
      occupiedCount: 0,
      error: null,
      lastUpdate: Date.now()
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("does not fetch when stations is empty", () => {
    renderWithStations([]);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("fetches usage rates and sets echarts options", async () => {
    const stations = [{ id: 1, name: "Cardiff Central" }];
    
    const mockStationData = new Map([
      [1, { usageRate: 0.8, currentCount: 16, capacity: 20 }]
    ]);

    useOverviewStream.mockReturnValue({
      stationData: mockStationData,
      occupiedCount: 16,
      error: null,
      lastUpdate: Date.now()
    });

    renderWithStations(stations);

    await waitFor(() => expect(setOptionMock).toHaveBeenCalled());

    const optionArg = setOptionMock.mock.calls[setOptionMock.mock.calls.length - 1][0];
    expect(optionArg.series[0].data[0].itemStyle.color).toBe("#ffa726");
  });

  it("falls back to usageRate 0 when fetch fails", async () => {
    const stations = [{ id: 2, name: "Newport" }];
    
    // Mock empty station data (default 0 usage)
    useOverviewStream.mockReturnValue({
      stationData: new Map([[2, { usageRate: 0, currentCount: 0, capacity: 20 }]]),
      occupiedCount: 0,
      error: null,
      lastUpdate: Date.now()
    });

    renderWithStations(stations);

    await waitFor(() => expect(setOptionMock).toHaveBeenCalled());
    const optionArg = setOptionMock.mock.calls[setOptionMock.mock.calls.length - 1][0];
    expect(optionArg.series[0].data[0].value[2]).toBe(0);
    expect(optionArg.series[0].data[0].itemStyle.color).toBe("#ffe561");
  });

  it("sets red colour when usageRate >= 1", async () => {
    const stations = [{ id: 3, name: "Swansea" }];
    
    const mockStationData = new Map([
      [3, { usageRate: 1.3, currentCount: 26, capacity: 20 }]
    ]);

    useOverviewStream.mockReturnValue({
      stationData: mockStationData,
      occupiedCount: 26,
      error: null,
      lastUpdate: Date.now()
    });

    renderWithStations(stations);

    await waitFor(() => expect(setOptionMock).toHaveBeenCalled());
    const optionArg = setOptionMock.mock.calls[setOptionMock.mock.calls.length - 1][0];
    expect(optionArg.series[0].data[0].itemStyle.color).toBe("#ef5350");
  });

  it("navigates on click with matching station id", async () => {
    const stations = [{ id: 1, name: "Cardiff Central" }];
    
    const mockStationData = new Map([
      [1, { usageRate: 0.5, currentCount: 10, capacity: 20 }]
    ]);

    useOverviewStream.mockReturnValue({
      stationData: mockStationData,
      occupiedCount: 10,
      error: null,
      lastUpdate: Date.now()
    });

    renderWithStations(stations);

    await waitFor(() => expect(onMock).toHaveBeenCalled());
    
    // Mock getOption to return the expected structure
    getOptionMock.mockReturnValue({
      series: [{
        data: [{ name: "Cardiff Central", id: 1 }]
      }]
    });
    
    const clickHandler = onMock.mock.calls.find(
      ([event]) => event === "click",
    )[1];
    act(() => {
      clickHandler({ name: "Cardiff Central" });
    });

    expect(navigateMock).toHaveBeenCalledWith("/stations/1");
  });

  it("disposes chart on unmount", async () => {
    const stations = [{ id: 1, name: "Cardiff Central" }];
    
    const mockStationData = new Map([
      [1, { usageRate: 0.5, currentCount: 10, capacity: 20 }]
    ]);

    useOverviewStream.mockReturnValue({
      stationData: mockStationData,
      occupiedCount: 10,
      error: null,
      lastUpdate: Date.now()
    });

    const { unmount } = renderWithStations(stations);

    await waitFor(() => expect(setOptionMock).toHaveBeenCalled());
    unmount();
    expect(disposeMock).toHaveBeenCalled();
  });
});
