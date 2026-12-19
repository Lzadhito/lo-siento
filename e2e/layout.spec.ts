import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// Mobile only: every screen must fit the phone width with no sideways scroll.
for (const width of [360, 390, 430]) {
  test(`main screens, profile and settings fit a ${width} px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await completeSetup(page);
    for (const path of ["/", "/food", "/today", "/profile", "/settings"]) {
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

// Button, tab and badge labels stay on one line at phone widths.
for (const width of [360, 390, 430]) {
  test(`button labels stay on one line at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await completeSetup(page);
    for (const path of ["/", "/food", "/food/browse", "/food/warteg", "/food/home-menu", "/today", "/partner", "/profile", "/settings"]) {
      await page.goto(path);
      await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
      const wrapped = await page.evaluate(() =>
        [...document.querySelectorAll(".btn, .tab, .badge")]
          .filter((el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            const lines = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
            return lines.size > 1 || el.scrollWidth > el.clientWidth + 1;
          })
          .map((el) => el.textContent?.trim()),
      );
      expect(wrapped, `${path} has wrapped labels`).toEqual([]);
    }
  });
}

// Netlify's free plan pins a "Powered by Netlify" badge (about 170 px wide) to the bottom right.
// The main nav must leave that corner free so every tab stays tappable.
for (const width of [360, 390, 430]) {
  test(`main nav leaves the bottom-right corner free at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await completeSetup(page);
    const box = await page.getByRole("navigation", { name: "Main" }).boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(width - 190);
  });
}
