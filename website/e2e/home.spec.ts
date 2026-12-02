import { test, expect } from "@playwright/test";

test("homepage shows the start page, next steps and the badge", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Start here." })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Learn more about Amorfa" })
  ).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(3);

  const badge = page.getByRole("link", { name: /Made on Amorfa/i });
  await expect(badge).toBeVisible();
  await expect(badge).toHaveAttribute("href", "https://unidoka.com/amorfa");
});
