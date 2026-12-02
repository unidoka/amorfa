import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Container } from "@/components/ui/container";

describe("Container", () => {
  it("centers content with the default max width", () => {
    const { container } = render(<Container data-testid="c" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain("mx-auto");
    expect(el.className).toContain("xl:max-w-[1200px]");
  });

  it("drops the max width for the full-width variant", () => {
    const { container } = render(<Container variant="full-width" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain("sm:px-6");
    expect(el.className).not.toContain("xl:max-w-[1200px]");
  });

  it("keeps caller classes", () => {
    const { container } = render(<Container className="py-12" />);
    expect((container.firstElementChild as HTMLElement).className).toContain("py-12");
  });
});
