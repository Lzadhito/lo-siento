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

test("dock has three tabs and navigates between screens", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  const dock = page.getByRole("navigation", { name: "Main" });
  await expect(dock.getByRole("link")).toHaveText(["Home", "Food", "Progress"]);
  await dock.getByRole("link", { name: "Progress" }).click();
  await expect(page).toHaveURL(/\/progress$/);
  await expect(page.getByRole("heading", { name: "Progress" })).toBeVisible();
});

test("avatar opens one page with profile and settings", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  await page.getByRole("link", { name: "Profile and settings" }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Partner" })).toBeVisible();
});

test("old settings link still opens the profile page", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
});
