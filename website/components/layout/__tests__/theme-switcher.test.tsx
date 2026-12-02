import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";

const setTheme = vi.fn();
let theme: string | undefined = "system";

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme, setTheme }),
}));

describe("ThemeSwitcher", () => {
  beforeEach(() => {
    setTheme.mockClear();
    theme = "system";
  });

  it("offers the three theme options", () => {
    render(<ThemeSwitcher />);
    expect(screen.getByRole("button", { name: "Системная" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Светлая" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Тёмная" })).toBeInTheDocument();
  });

  it("sets the theme on click", () => {
    render(<ThemeSwitcher />);
    fireEvent.click(screen.getByRole("button", { name: "Тёмная" }));
    expect(setTheme).toHaveBeenCalledWith("dark");
  });

  it("highlights the active option", () => {
    theme = "light";
    render(<ThemeSwitcher />);
    expect(screen.getByRole("button", { name: "Светлая" }).className).toContain(
      "bg-(--on-bg-high)"
    );
  });
});
