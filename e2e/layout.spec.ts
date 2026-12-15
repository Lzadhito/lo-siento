import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// Mobile only: every screen must fit the phone width with no sideways scroll.
for (const width of [360, 390, 430]) {
  test(`main screens and the profile page fit a ${width} px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await completeSetup(page);
    for (const path of ["/", "/food", "/progress", "/profile"]) {
      await page.goto(path);
      await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `${path} scrolls sideways`).toBeLessThanOrEqual(width);
    }
  });
}
