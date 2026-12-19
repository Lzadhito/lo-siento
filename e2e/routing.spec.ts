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

test("dock has two tabs and an old Progress link lands on Home (FB-023)", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  const dock = page.getByRole("navigation", { name: "Main" });
  await expect(dock.getByRole("link")).toHaveText(["Home", "Food"]);
  await dock.getByRole("link", { name: "Food" }).click();
  await expect(page).toHaveURL(/\/food$/);
  await page.goto("/progress");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByLabel("Calendar")).toBeVisible();
  await expect(page.getByLabel("Summary")).toBeVisible();
});

test("avatar menu opens Profile or Settings", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  const avatar = page.getByRole("button", { name: "Profile and settings" });
  await avatar.click();
  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  // The menu closes after picking.
  await expect(page.getByRole("link", { name: "Settings", exact: true })).toBeHidden();

  await avatar.click();
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Friends" })).toBeVisible();
});
