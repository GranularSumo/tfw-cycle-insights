import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import userEvent from "@testing-library/user-event";
import Sidebar from "../components/Sidebar/Sidebar";
import { describe, it, expect } from "vitest";
import styles from "../components/Sidebar/Sidebar.module.css";

describe("<Sidebar />", () => {
  const linkTexts = [
    "Overview",
    "Stations",
    "Reports",
    "Upload",
    "Help",
    "Logout",
  ];

  it("renders all navigation links", () => {
    render(
        <MemoryRouter initialEntries={["/"]}>
          <Sidebar />
        </MemoryRouter>,
    );

    // check branding
    expect(screen.getByText(/Transport\s*for\s*Wales/i)).toBeInTheDocument();

    // check each link text is present
    linkTexts.forEach((text) => {
      const link = screen.getByText(text);
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute("href");
    });
  });

  // check that the active-view is working correctly
  it("applies active-view to the correct NavLink", async () => {
    render(
        <MemoryRouter initialEntries={["/stations"]}>
          <Sidebar />
        </MemoryRouter>,
    );
    const stationsLink = screen.getByText("Stations");
    expect(stationsLink).toHaveClass(styles.activeView);

    const overviewLink = screen.getByText("Overview");
    expect(overviewLink).not.toHaveClass(styles.activeView);
  });

  it("updates active class when user clicks a link", async () => {
    render(
        <MemoryRouter initialEntries={["/"]}>
          <Sidebar />
        </MemoryRouter>,
    );
    const helpLink = screen.getByText("Help");
    await userEvent.click(helpLink);

    expect(helpLink).toHaveClass(styles.activeView);
  });
});
