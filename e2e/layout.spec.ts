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

for (const width of [360, 390, 430]) {
  test(`top tabs sit under the title and the bottom bar covers nothing, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    await page.goto("/");
    await completeSetup(page);
    const bar = page.getByRole("navigation", { name: "Main" });
    for (const path of ["/", "/food", "/friends", "/profile", "/profile?tab=details", "/settings"]) {
      await page.goto(path);
      const box = (await bar.boundingBox())!;
      expect(Math.round(box.y + box.height), `${path}: the bar sits at the bottom`).toBe(780);
      expect(box.width).toBeLessThanOrEqual(width);
      // Cards fill in from the phone's data, so scroll to the end until the page stops growing.
      const last = () =>
        page.locator("main > section").last().evaluate((s) => {
          window.scrollTo(0, document.documentElement.scrollHeight);
          return s.lastElementChild!.getBoundingClientRect().bottom;
        });
      await expect.poll(last, `${path}: the last card ends above the bar`).toBeLessThanOrEqual(box.y);
    }
    for (const path of ["/", "/food"]) {
      await page.goto(path);
      const title = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
      const tabs = (await page.getByRole("navigation", { name: "Journey" }).boundingBox())!;
      expect(tabs.y, `${path} tabs sit below the title`).toBeGreaterThanOrEqual(title.y + title.height);
      expect(tabs.y).toBeLessThan(200);
    }
    // These have their own bar at the bottom: the Start button and the rest bar.
    await page.goto("/today");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(bar).toHaveCount(0);
    await page.goto("/session");
    await expect(page.locator("main > section")).toBeVisible();
    await expect(bar).toHaveCount(0);
  });
}
