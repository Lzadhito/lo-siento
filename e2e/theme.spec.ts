import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

test("Arcade is the default, follows dark mode, other looks are opt-in and stay after a reload, all fit 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await completeSetup(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "arcade");

  for (const path of ["/", "/food", "/progress", "/settings"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "arcade");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }

  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "arcade-dark");

  await page.goto("/settings");
  await expect(page.getByRole("radio", { name: "Arcade dark" })).toHaveAttribute("aria-checked", "true");
  for (const [label, id] of [["Calm", "cupcake"], ["Cartoon", "cartoon"], ["Arcade", "arcade"]] as const) {
    await page.getByRole("radio", { name: label, exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", id);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", id);
    await expect(page.getByRole("radio", { name: label, exact: true })).toHaveAttribute("aria-checked", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
});
