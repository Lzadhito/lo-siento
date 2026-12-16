import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

test("playful look is opt-in, stays after a reload, and fits 360 px (FB-012)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await completeSetup(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "cupcake");

  await page.goto("/settings");
  await page.getByRole("radio", { name: "Playful" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "playful");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "playful");
  await expect(page.getByRole("radio", { name: "Playful" })).toHaveAttribute("aria-checked", "true");

  for (const path of ["/", "/food", "/progress", "/settings"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "playful");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }

  await page.goto("/settings");
  await page.getByRole("radio", { name: "Calm" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "cupcake");
});
