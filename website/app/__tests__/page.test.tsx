import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

describe("start page", () => {
  it("shows the heading and the primary action", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: "Start here, start now" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Amorfa home page" })).toHaveAttribute(
      "href",
      "https://unidoka.com/amorfa"
    );
  });

  it("lists the three next steps in order", () => {
    render(<Home />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining("Open your agent"),
      expect.stringContaining("Describe the change"),
      expect.stringContaining("Review and ship"),
    ]);
  });

  it("asks the reader to keep the badge", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: "Keep the badge" })).toBeInTheDocument();
  });
});
