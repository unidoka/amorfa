import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/layout/footer/footer";

describe("Footer", () => {
  it("links the badge to unidoka.com/amorfa", () => {
    render(<Footer />);
    const badge = screen.getByRole("link", { name: /Made on Amorfa/i });
    expect(badge).toHaveAttribute("href", "https://unidoka.com/amorfa");
    expect(badge).toHaveAttribute("target", "_blank");
    expect(badge).toHaveAttribute("rel", "noopener noreferrer");
  });
});
