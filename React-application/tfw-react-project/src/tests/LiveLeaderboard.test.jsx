import {render, screen, waitFor} from "@testing-library/react";
import {vi} from "vitest";
import React from "react";
import LiveLeaderboard from "../components/LiveLeaderboard/LiveLeaderboard.jsx";
import {StationsContext} from "../contexts/StationsContext.js";

const disposeMock = vi.fn();
const onMock = vi.fn();
const setOptionMock = vi.fn();

vi.mock("echarts", () => ({
    init: vi.fn(() => ({
        setOption: setOptionMock,
        on: onMock,
        dispose: disposeMock,
    })),
}));

const navigateMock = vi.fn();
vi.mock("react-router-dom", async (importOriginal) => {
    const mod = await importOriginal();
    return {
        ...mod,
        useNavigate: () => navigateMock,
    };
});

describe("LiveLeaderboard", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("does nothing when stations is empty", () => {
        global.fetch = vi.fn();

        render(
            <StationsContext.Provider value={{ stations: [] }}>
                <LiveLeaderboard />
            </StationsContext.Provider>
        );

        expect(global.fetch).not.toHaveBeenCalled();
        expect(setOptionMock).not.toHaveBeenCalled();
    });

    it("fetches usage data and renders chart", async () => {
        global.fetch = vi.fn((url) => {
            if (url.includes("1")) {
                return Promise.resolve({
                    json: () => Promise.resolve({usageRate: 0.5}),
                });
            }
            if (url.includes("2")) {
                return Promise.resolve({
                    json: () => Promise.resolve({usageRate: 0.8}),
                });
            }
        });

        const stations = [
        {id: 1, name: "test station 1"},
        {id: 2, name: "test station 2"},
        ];

        render(
            <StationsContext.Provider value={{ stations }}>
                <LiveLeaderboard />
            </StationsContext.Provider>
        );

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledTimes(2);
            expect(setOptionMock).toHaveBeenCalledTimes(1);
        });
    });

    it("navigates to stations page on chart click", async () => {
        global.fetch = vi.fn(() =>
            Promise.resolve({
                json: () => Promise.resolve({usageRate: 1}),
            })
        );
        const stations = [{id: 3, name: "test station 3"}];

        render(
            <StationsContext.Provider value={{stations}}>
                <LiveLeaderboard/>
            </StationsContext.Provider>
        );

        await waitFor(() => {
            expect(setOptionMock).toHaveBeenCalled();
        });

        const clickHandler = onMock.mock.calls.find(
            (c) => c[0] === "click"
        )[1];
        clickHandler({name: "test station 3"});
        expect(navigateMock).toHaveBeenCalledWith("/stations/3");
    });

    it("handles fetch errors", async () => {
        global.fetch = vi.fn(() => Promise.reject("API error"));

        const stations = [{ id: 4, name: "test station 4" }];

        render(
            <StationsContext.Provider value={{ stations }}>
                <LiveLeaderboard />
            </StationsContext.Provider>
        );

        await waitFor(() => {
            expect(setOptionMock).toHaveBeenCalled();
        });
    });
});


