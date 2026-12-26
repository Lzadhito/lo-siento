import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

test("Friends is in the bottom bar and fits a phone (F42)", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  await page.setViewportSize({ width: 360, height: 780 });
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Friends" }).click();
  await expect(page.getByRole("heading", { name: "Friends" })).toBeVisible();
  // This build has no server, so it explains instead of showing friends.
  await expect(page.getByText("Friends aren't set up in this version")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  await page.goto("/partner");
  await expect(page.getByRole("heading", { name: "Friends" })).toBeVisible();
});
