import { expect, type Page } from "@playwright/test";

/** Before the first session the Home button says "first"; after, "today's". */
export const startLink = /Start (today's|your first) session/;

/** The landing page is on the screen: Home has the same big title, so look for its own first section. */
export const landingTitle = (page: Page) => page.getByRole("heading", { name: "Watch your weights go up" });

/** Someone new in a browser opens on the landing page (openspec landing-page). Goes on to the questions. */
export async function passLanding(page: Page) {
  await page.getByRole("link", { name: "Start your quest" }).first().click();
  await expect(page.getByRole("heading", { name: "Your throne is waiting" })).toBeVisible();
}

/** Fills the one-page onboarding with a sample person and opens Home. */
export async function completeSetup(page: Page, days = ["Mon", "Wed", "Fri"], quests = ["Gym"]) {
  const landing = page.getByRole("link", { name: "Start your quest" }).first();
  await expect(landing.or(page.getByRole("heading", { name: "Your throne is waiting" }))).toBeVisible();
  if (await landing.isVisible()) await passLanding(page);
  await expect(page.getByLabel("Nickname")).toHaveValue("");
  await page.getByLabel("Nickname").fill("Budi");
  await page.getByLabel("Birth year").fill("1990");
  await page.getByLabel("Height (cm)").fill("167");
  await page.getByLabel("Weight (kg)").fill("76");
  await page.getByRole("button", { name: "Male", exact: true }).click();
  for (const quest of quests) await page.getByRole("button", { name: quest, exact: true }).click();
  for (const day of days) await page.getByRole("button", { name: day, exact: true }).click();
  await page.getByRole("button", { name: "Let's go" }).click();
  await expect(page.getByRole("heading", { name: "Side Quest" })).toBeVisible();
  // The app takes its first look at achievements just after this. Workouts seeded before that count as old, so
  // wait, or the reward moment never comes.
  await page.waitForFunction(() => Object.keys(localStorage).some((k) => k.startsWith("lo-siento:achievements-seen:")));
}

/** cp11: something new unlocked. Checks the reward moment names it, then closes it. */
export async function celebrate(page: Page, title: string) {
  const moment = page.getByRole("dialog", { name: "Reward moment" });
  // The hop and a new crown play first (FB-080).
  await expect(moment).toContainText(title, { timeout: 10_000 });
  // After a gym session the way on is the questions; anywhere else it is "Nice!".
  await moment.getByRole("button", { name: /^(Nice!|Tune next workout)$/ }).click();
  await expect(moment).toBeHidden();
}

/** Full body and Functional share a card with a Quick and a Split button. */
const ways: Record<string, string> = {
  "Full body": "Full body, Quick, 2 days a week",
  "Full body split": "Full body, Split, 4 days a week",
  Functional: "Functional, Quick, 2-3 days a week",
  "Functional split": "Functional, Split, 4 days a week",
};

/** Today's Packages sheet: picks a package, or a day under "Just today". */
export async function pickPackage(page: Page, name: string) {
  await page.getByRole("button", { name: "Packages", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Pick a package" });
  await sheet.getByRole("button", { name: ways[name] ?? name, exact: true }).click();
  await expect(sheet).toBeHidden();
}
