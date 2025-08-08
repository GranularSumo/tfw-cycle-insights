import { render, screen } from "@testing-library/react";
import SensorList from "../components/SensorDisplay/SensorList.jsx";

test("Show no sensor data message if empty", () => {
  render(<SensorList sensors={[]} />);
  expect(screen.getByText(/No Sensor data yet/i)).toBeInTheDocument();
});

test("renders table with sensors", () => {
  const sensors = [
    {
      sensorId: 1,
      name: "Sensor A",
      isOn: true,
      lastUpdated: new Date().toISOString(),
    },
    { sensorId: 2, name: "Sensor B", isOn: false, lastUpdated: null },
  ];

  render(<SensorList sensors={sensors} />);

  expect(screen.getByText(/Sensor ID/i)).toBeInTheDocument();
  expect(screen.getByText(/Name/i)).toBeInTheDocument();

  expect(screen.getByText("Sensor A")).toBeInTheDocument();
  expect(screen.getByText("Occupied")).toBeInTheDocument();

  expect(screen.getByText("Sensor B")).toBeInTheDocument();
  expect(screen.getByText("Free")).toBeInTheDocument();
});
