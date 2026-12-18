import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

test("cartoon look is the default, calm is opt-in and stays after a reload, both fit 360 px (FB-012b)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await completeSetup(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "cartoon");

  for (const path of ["/", "/food", "/progress", "/settings"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "cartoon");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }

  await page.goto("/settings");
  await expect(page.getByRole("radio", { name: "Cartoon" })).toHaveAttribute("aria-checked", "true");
  await page.getByRole("radio", { name: "Calm" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "cupcake");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "cupcake");
  await expect(page.getByRole("radio", { name: "Calm" })).toHaveAttribute("aria-checked", "true");

  await page.getByRole("radio", { name: "Cartoon" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "cartoon");
});
