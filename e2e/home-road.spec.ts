import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-078: Home opens on the road, with the start button on the first screen. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

for (const [width, height] of [[390, 844], [360, 780]] as const)
  for (const look of ["light", "dark"])
    test(`road first, start button in sight (${width} px, ${look})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      await completeSetup(page);
      if (look === "dark") {
        await page.goto("/settings");
        await page.getByLabel("Dark mode").check();
        await page.goto("/");
      }
      const road = page.getByRole("img", { name: "Step 0 of 12" });
      const start = page.getByRole("link", { name: "Start your first session" });
      await expect(road).toBeVisible();
      await expect(page.getByText("First crown: 1 workout")).toBeVisible();
      const box = async (l: typeof road) => (await l.boundingBox())!;
      const bar = await box(page.getByRole("navigation", { name: "Main" }));
      expect((await box(road)).width).toBe(width);
      const me = await box(road.locator(".road-me"));
      expect(me.x).toBeGreaterThanOrEqual(0);
      expect((await box(road)).y).toBeLessThan((await box(start)).y);
      expect((await box(start)).y + (await box(start)).height).toBeLessThan(bar.y);
      expect((await box(page.getByLabel("Calendar"))).y).toBeGreaterThan((await box(start)).y);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (shots) await page.screenshot({ path: `${shots}/home-${width}-${look}.png` });
      if (shots) await page.screenshot({ path: `${shots}/home-${width}-${look}-full.png`, fullPage: true });
    });
