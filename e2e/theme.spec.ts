import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

test("Light is the default even on a dark phone; the Dark mode switch sticks after a reload; both fit 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await completeSetup(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "arcade");

  for (const path of ["/", "/food", "/today", "/settings"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "arcade");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }

  const dark = page.getByRole("switch", { name: /Dark mode/ });
  await expect(dark).not.toBeChecked();
  for (const [on, id] of [[true, "arcade-dark"], [false, "arcade"]] as const) {
    await dark.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", id);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", id);
    if (on) await expect(dark).toBeChecked();
    else await expect(dark).not.toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
});
