import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HistoricalUsageChartToggle from "../components/HistoricalChartView/HistoricalUsageChartToggle.jsx";

vi.mock("react-router", () => ({
  useParams: () => ({ id: "42" }),
}));

vi.mock("react-datepicker", () => ({
  __esModule: true,
  default: ({ selected, onChange, className, placeholder, disabled, ...htmlProps }) => {
    // Only pass through valid HTML input props, filter out DatePicker-specific props
    const validProps = {};
    const validInputProps = ['id', 'name', 'required', 'autoComplete', 'tabIndex'];
    
    validInputProps.forEach(prop => {
      if (htmlProps[prop] !== undefined) {
        validProps[prop] = htmlProps[prop];
      }
    });

    return (
      <input
        {...validProps}
        data-testid="datepicker"
        type="date"
        className={className}
        placeholder={placeholder}
        disabled={disabled}
        value={selected ? selected.toLocaleDateString("sv-SE") : ""}
        onChange={(e) => onChange(new Date(e.target.value))}
      />
    );
  },
}));

vi.mock("echarts-for-react", () => ({
  __esModule: true,
  default: () => <div data-testid="echart" />,
}));

const mockFetch = (json = {}) =>
  vi
    .spyOn(global, "fetch")
    .mockResolvedValue({ ok: true, json: async () => json });

describe("<HistoricalUsageChartToggle>", () => {
  const user = userEvent.setup();

  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllTimers();
  });

  it("toggles the panel on button click", async () => {
    mockFetch({});
    render(<HistoricalUsageChartToggle />);

    expect(screen.queryByText(/from:/i)).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /show historical view/i }),
    );
    expect(screen.getByText(/from:/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /hide historical view/i }),
    );
    expect(screen.queryByText(/from:/i)).not.toBeInTheDocument();
  });

  it("renders the AVG chart after Apply", async () => {
    mockFetch({ test: 1 });
    render(<HistoricalUsageChartToggle />);

    await user.click(
      screen.getByRole("button", { name: /show historical view/i }),
    );

    // Use the preset to avoid typing into <input type="date">
    await user.click(screen.getByRole("button", { name: /last 7 days/i }));

    await user.click(screen.getByRole("button", { name: /apply/i }));

    expect(await screen.findByTestId("echart")).toBeInTheDocument();
  });

  it("switches to Overflow chart when radio selected", async () => {
    mockFetch({ test: 1 });
    render(<HistoricalUsageChartToggle />);

    await user.click(
      screen.getByRole("button", { name: /show historical view/i }),
    );

    await user.click(screen.getByRole("button", { name: /this month/i }));

    await user.click(screen.getByRole("radio", { name: /overflows/i }));
    await user.click(screen.getByRole("button", { name: /apply/i }));

    expect(await screen.findByTestId("echart")).toBeInTheDocument();
  });
});
