import { test, expect, type Page } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

const fits = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
const shot = (page: Page, name: string) => (process.env.SHOTS ? page.screenshot({ fullPage: true, path: `${process.env.SHOTS}/${name}.png` }) : null);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
});

test("sports only: Home and Today never lead with the gym (FB-077)", async ({ page }) => {
  await completeSetup(page, ["Mon"], ["Padel", "Badminton"]);
  const card = page.getByLabel("This week");
  await expect(card.getByRole("link", { name: "Log padel" })).toBeVisible();
  await expect(card).not.toContainText(/session|30-minute|weights/i);
  await shot(page, "home-sports");
  await card.getByRole("button", { name: "Badminton" }).click();
  await fits(page);
  await card.getByRole("link", { name: "Log badminton" }).click();
  await expect(page.getByRole("heading", { name: "Badminton" })).toBeVisible();
  await page.getByRole("radio", { name: "Solid" }).check();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await celebrate(page, "First workout");
  await expect(card).toContainText("1 of 1 days this week");
  // Opened with nothing picked, Today starts on the first pick. The gym is still there.
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: "Padel" })).toBeVisible();
  await expect(page.getByTestId("activity-picker").getByRole("radio", { name: "Workout" })).toBeAttached();
});

test("gym and sports share one gold button; Profile changes the picks offline (FB-077)", async ({ page, context }) => {
  await completeSetup(page, ["Mon"], ["Gym", "Padel", "Running", "Swimming", "Yoga"]);
  await page.evaluate(() => navigator.serviceWorker.ready);
  const card = page.getByLabel("This week");
  await expect(card.getByRole("link", { name: "Start your first session" })).toBeVisible();
  await expect(card.getByRole("link", { name: /30-minute/ })).toBeVisible();
  await fits(page);
  await shot(page, "home-both");
  await card.getByRole("button", { name: "Yoga" }).click();
  await expect(card.getByRole("link", { name: "Log yoga" })).toHaveAttribute("href", "/today?do=yoga");
  await expect(card.getByRole("link", { name: /30-minute/ })).toHaveCount(0);

  await page.reload();
  await context.setOffline(true);
  await page.goto("/profile?tab=details");
  const picks = page.getByRole("group", { name: "Your side quests" });
  await fits(page);
  for (const name of ["Gym", "Running", "Swimming", "Yoga"]) {
    await picks.getByRole("button", { name, exact: true }).click();
    await expect(picks.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "false");
  }
  await page.goto("/");
  await expect(card.getByRole("link", { name: "Log padel" })).toBeVisible();
  await expect(card.getByRole("group", { name: "What are you doing today?" })).toHaveCount(0);
});

test("start with only walking, then add the gym, then a sport, all from Home (FB-082)", async ({ page }) => {
  await completeSetup(page, ["Mon"], ["Walk"]);
  const card = page.getByLabel("This week");
  await expect(card.getByRole("link", { name: "Start a walk" })).toBeVisible();
  const row = card.getByRole("group", { name: "What are you doing today?" });
  await expect(row).toHaveCount(0);

  const sheet = page.getByRole("dialog", { name: "Add a side quest" });
  await card.getByRole("button", { name: "+ Add gym or sport" }).click();
  await fits(page);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/add-sheet.png` });
  await sheet.getByRole("button", { name: "Gym", exact: true }).click();
  await sheet.getByRole("button", { name: "Done" }).click();
  await expect(sheet).toHaveCount(0);
  await expect(card.getByRole("link", { name: "Start your first session" })).toBeVisible();
  await expect(row.getByRole("button")).toHaveText(["Gym", "Walk"]);

  await card.getByRole("button", { name: "+ Add gym or sport" }).click();
  await sheet.getByRole("button", { name: "Padel", exact: true }).click();
  await sheet.getByRole("button", { name: "Done" }).click();
  await expect(card.getByRole("link", { name: "Log padel" })).toBeVisible();
  await expect(row.getByRole("button")).toHaveText(["Gym", "Padel", "Walk"]);
  await shot(page, "walk-grown");

  // The gym added later opens a ready session, with no extra setup.
  await row.getByRole("button", { name: "Gym" }).click();
  await card.getByRole("link", { name: "Start your first session" }).click();
  await expect(page.getByRole("button", { name: "Start session" })).toBeVisible();
});
