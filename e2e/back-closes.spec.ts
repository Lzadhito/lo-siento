import { test, expect } from "@playwright/test";
import { completeSetup, pickPackage } from "./helpers";

// FB-103: back closes the open sheet, not the page.
test("back closes the open sheet and stays on the page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await completeSetup(page);
  // Reach Today through the app, so there is a page behind it to go back to.
  await page.getByRole("link", { name: "Start your first session" }).click();
  await expect(page).toHaveURL(/\/today$/);
  const depth = () => page.evaluate(() => (history.state as { _sheet?: number } | null)?._sheet ?? 0);
  const sheet = page.getByRole("dialog", { name: "Pick a package" });
  const openSheet = async () => {
    await page.getByRole("button", { name: "Packages", exact: true }).click();
    await expect(sheet).toBeVisible();
    await expect.poll(depth).toBe(1);
  };

  await openSheet();
  await page.goBack();
  await expect(sheet).toHaveCount(0);
  await expect(page).toHaveURL(/\/today$/);

  // Closed with its button: one back still leaves the page.
  await openSheet();
  await sheet.getByRole("button", { name: "Close", exact: true }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page).toHaveURL(/\/today$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: "Start your first session" }).click();
  await expect(page).toHaveURL(/\/today$/);

  // A photo over a swap sheet: one back each.
  await pickPackage(page, "Legs & glutes");
  await page.getByRole("button", { name: "Start session" }).click();
  const card = page.getByRole("article", { name: "Leg press", exact: true });
  await card.getByRole("button", { name: "Swap" }).click();
  const swap = page.getByRole("dialog", { name: "Swap Leg press" });
  await expect.poll(depth).toBe(1);
  await swap.getByRole("button", { name: /, full screen$/ }).first().click();
  const viewer = page.locator("dialog[open]");
  await expect.poll(depth).toBe(2);
  await page.goBack();
  await expect(viewer).toHaveCount(0);
  await expect(swap).toBeVisible();
  await page.goBack();
  await expect(swap).toHaveCount(0);
  await expect(page).toHaveURL(/\/session$/);

  // A link inside a sheet still opens its page, and back from there does not get stuck.
  for (const n of [1, 2, 3]) await card.getByRole("button", { name: `Log set ${n}` }).click({ timeout: 2000 }).catch(() => undefined);
  await page.getByRole("button", { name: "Finish session" }).click();
  const moment = page.getByRole("dialog", { name: "Reward moment" });
  await expect.poll(depth, { timeout: 10_000 }).toBe(1);
  await moment.getByRole("link", { name: /home/i }).click();
  await expect(moment).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(/\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/session$/);
});
