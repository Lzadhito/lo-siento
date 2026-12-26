import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// Mobile only: every screen must fit the phone width with no sideways scroll.
for (const width of [360, 390, 430]) {
  test(`main screens, profile and settings fit a ${width} px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await completeSetup(page);
    for (const path of ["/", "/food", "/today", "/lifts", "/profile", "/profile?tab=details", "/settings"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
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

// Button, tab and badge labels stay on one line at phone widths. Round buttons hold one sign and a tap area wider than themselves.
for (const width of [360, 390, 430]) {
  test(`button labels stay on one line at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await completeSetup(page);
    for (const path of ["/", "/food", "/food/browse", "/food/warteg", "/food/home-menu", "/today", "/partner", "/profile", "/profile?tab=details", "/settings"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const wrapped = await page.evaluate(() =>
        [...document.querySelectorAll(".btn:not(.btn-circle), .tab, .badge")]
          .filter((el) => {
            // Text only: an icon next to the label (main tabs) sits at its own height.
            const texts: Text[] = [];
            const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            while (walk.nextNode()) texts.push(walk.currentNode as Text);
            const rects = texts.flatMap((t) => {
              const range = document.createRange();
              range.selectNodeContents(t);
              return [...range.getClientRects()];
            });
            const lines = new Set(rects.filter((r) => r.width > 0).map((r) => Math.round(r.top)));
            return lines.size > 1 || el.scrollWidth > el.clientWidth + 1;
          })
          .map((el) => el.textContent?.trim()),
      );
      expect(wrapped, `${path} has wrapped labels`).toEqual([]);
    }
  });
}

// Netlify's free plan pins a "Powered by Netlify" badge to the bottom right of every page.
// The main tabs sit right under the title of Home and Food, so the badge never covers a tab.
for (const width of [360, 390, 430]) {
  test(`main tabs sit under the title, clear of the Netlify badge, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await completeSetup(page);
    for (const path of ["/", "/food"]) {
      await page.goto(path);
      const title = await page.getByRole("heading", { level: 1 }).boundingBox();
      const box = await page.getByRole("navigation", { name: "Main" }).boundingBox();
      expect(box!.y, `${path} tabs sit below the title`).toBeGreaterThanOrEqual(title!.y + title!.height);
      expect(box!.y).toBeLessThan(200);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }
  });
}
