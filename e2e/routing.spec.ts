import { test, expect } from "@playwright/test";
import { completeSetup, landingTitle, passLanding } from "./helpers";

test("first launch in a browser goes to the landing page from any screen, then to setup", async ({ page }) => {
  await page.goto("/profile");
  await expect(landingTitle(page)).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(0);
  await passLanding(page);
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

test("Home and Food are top tabs, Friends is in the bottom bar, and an old Progress link lands on Profile (FB-053)", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  const tabs = page.getByRole("navigation", { name: "Journey" });
  const bar = page.getByRole("navigation", { name: "Main" });
  await expect(tabs.getByRole("link")).toHaveText(["Home", "Food"]);
  await expect(bar.getByRole("link")).toHaveText(["Journey", "Friends"]);
  await tabs.getByRole("link", { name: "Food" }).click();
  await expect(page).toHaveURL(/\/food$/);
  await bar.getByRole("link", { name: "Friends" }).click();
  await expect(page).toHaveURL(/\/friends$/);
  await expect(tabs).toHaveCount(0);
  await bar.getByRole("link", { name: "Journey" }).click();
  await expect(tabs).toBeVisible();
  await page.goto("/progress");
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByLabel("Summary")).toBeVisible();
  await page.getByRole("link", { name: "My details" }).click();
  await expect(page.getByLabel("Nickname")).toHaveValue("Budi");
  await expect(page.getByLabel("Summary")).toBeHidden();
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
});

test("every avatar menu page has a way back home", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  const avatar = page.getByRole("button", { name: "Profile and settings" });
  for (const item of ["Profile", "Achievements", "Settings"]) {
    await avatar.click();
    await page.getByRole("link", { name: item, exact: true }).click();
    await page.getByRole("link", { name: "Home", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
  }
});
