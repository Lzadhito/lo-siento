import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

test("first launch goes to setup from any screen", async ({ page }) => {
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Who is using this phone?" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(0);
});

test("deep link reloads to the same screen", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
});

test("dock navigates between screens", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Settings" }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
});
