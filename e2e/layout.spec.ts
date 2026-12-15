import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// Mobile only: every screen must fit the phone width with no sideways scroll.
for (const width of [360, 390, 430]) {
  test(`main screens, profile and settings fit a ${width} px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await completeSetup(page);
    for (const path of ["/", "/food", "/progress", "/profile", "/settings"]) {
      await page.goto(path);
      await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `${path} scrolls sideways`).toBeLessThanOrEqual(width);
    }
    // The avatar menu opens inside the screen, not past its right edge.
    await page.getByRole("button", { name: "Profile and settings" }).click();
    const box = await page.getByRole("link", { name: "Settings", exact: true }).boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
