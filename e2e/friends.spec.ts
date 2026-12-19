import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

test("Friends opens from the avatar menu and fits a phone (F42)", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  await page.getByRole("button", { name: "Profile and settings" }).click();
  await page.getByRole("link", { name: "Friends" }).click();
  await expect(page.getByRole("heading", { name: "Friends" })).toBeVisible();
  // This build has no server, so it explains instead of showing friends.
  await expect(page.getByText("Friends aren't set up in this version")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  await page.goto("/partner");
  await expect(page.getByRole("heading", { name: "Friends" })).toBeVisible();
});
