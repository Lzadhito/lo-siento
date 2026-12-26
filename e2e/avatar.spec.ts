import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

test("pick a ready-made avatar on Profile; it shows at the top right, also offline (FB-051)", async ({ page, context }) => {
  await page.goto("/");
  await completeSetup(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.goto("/profile?tab=details");
  await page.getByRole("button", { name: "Change avatar" }).click();
  const sheet = page.getByRole("dialog", { name: "Pick your avatar" });
  await expect(sheet.locator("img")).toHaveCount(14);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await sheet.getByRole("button", { name: "Owl" }).click();
  await expect(sheet).toBeHidden();
  // The sheet closes before the save is done; the picture changes once it is.
  await expect(page.locator('main img[src="/avatars/owl.svg"]')).toBeVisible();

  await context.setOffline(true);
  await page.goto("/");
  const image = page.getByRole("button", { name: "Profile and settings" }).locator("img");
  await expect(image).toHaveAttribute("src", "/avatars/owl.svg");
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
});
