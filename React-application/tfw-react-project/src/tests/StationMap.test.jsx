import React from "react";
import { render, waitFor, act, cleanup } from "@testing-library/react";
import StationMap from "../components/StationMap/StationMap.jsx";
import { StationsContext } from "../contexts/StationsContext";
import { vi } from "vitest";

const setOptionMock = vi.fn();
const onMock = vi.fn();
const disposeMock = vi.fn();
vi.mock("echarts", () => ({
    init: vi.fn(() => ({
        setOption: setOptionMock,
        on: onMock,
        dispose: disposeMock,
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
        </StationsContext.Provider>
    );
};

describe("StationMap", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        global.fetch = vi.fn();
    });

    afterEach(() => {
        cleanup();
    });

    it("does not fetch when stations is empty", () => {
        renderWithStations([]);
        expect(global.fetch).not.toHaveBeenCalled();
    });

    it("fetches usage rates and sets echarts options", async () => {
        global.fetch.mockResolvedValueOnce({
            json: vi.fn().mockResolvedValue({ usageRate: 0.8 }),
        });

        const stations = [{ id: 1, name: "Cardiff Central" }];
        renderWithStations(stations);

        await waitFor(() => expect(global.fetch).toHaveBeenCalledWith("/api/stations/1/current-usage"));
        await waitFor(() => expect(setOptionMock).toHaveBeenCalled());

        const optionArg = setOptionMock.mock.calls[0][0];
        expect(optionArg.series[0].data[0].itemStyle.color).toBe("#ff9800");
    });

    it("falls back to usageRate 0 when fetch fails", async () => {
        global.fetch.mockRejectedValueOnce(new Error("Network error"));

        const stations = [{ id: 2, name: "Newport" }];
        renderWithStations(stations);

        await waitFor(() => expect(setOptionMock).toHaveBeenCalled());
        const optionArg = setOptionMock.mock.calls[0][0];
        expect(optionArg.series[0].data[0].value[2]).toBe(0);
        expect(optionArg.series[0].data[0].itemStyle.color).toBe("#ffeb3b");
    });

    it("sets red colour when usageRate >= 1", async () => {
        global.fetch.mockResolvedValueOnce({
            json: vi.fn().mockResolvedValue({ usageRate: 1.3 }),
        });

        const stations = [{ id: 3, name: "Swansea" }];
        renderWithStations(stations);

        await waitFor(() => expect(setOptionMock).toHaveBeenCalled());
        const optionArg = setOptionMock.mock.calls[0][0];
        expect(optionArg.series[0].data[0].itemStyle.color).toBe("#f44336");
    });

    it("navigates on click with matching station id", async () => {
        global.fetch.mockResolvedValueOnce({
            json: vi.fn().mockResolvedValue({ usageRate: 0.5 }),
        });

        const stations = [{ id: 1, name: "Cardiff Central" }];
        renderWithStations(stations);

        await waitFor(() => expect(onMock).toHaveBeenCalled());
        const clickHandler = onMock.mock.calls.find(([event]) => event === "click")[1];
        act(() => {
            clickHandler({ name: "Cardiff Central" });
        });

        expect(navigateMock).toHaveBeenCalledWith("/stations/1");
    });

    it("disposes chart on unmount", async () => {
        global.fetch.mockResolvedValueOnce({
            json: vi.fn().mockResolvedValue({ usageRate: 0.5 }),
        });

        const stations = [{ id: 1, name: "Cardiff Central" }];
        const { unmount } = renderWithStations(stations);

        await waitFor(() => expect(setOptionMock).toHaveBeenCalled());
        unmount();
        expect(disposeMock).toHaveBeenCalled();
    });
});
