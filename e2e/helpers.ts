import { expect, type Page } from "@playwright/test";

/** Before the first session the Home button says "first"; after, "today's". */
export const startLink = /Start (today's|your first) session/;

/** Fills the one-page onboarding with a sample person and opens Home. */
export async function completeSetup(page: Page, days = ["Mon", "Wed", "Fri"]) {
  await expect(page.getByRole("heading", { name: "Hey, welcome!" })).toBeVisible();
  await expect(page.getByLabel("Nickname")).toHaveValue("");
  await page.getByLabel("Nickname").fill("Budi");
  await page.getByLabel("Birth year").fill("1990");
  await page.getByLabel("Height (cm)").fill("167");
  await page.getByLabel("Weight (kg)").fill("76");
  await page.getByRole("button", { name: "Male", exact: true }).click();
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
  await expect(moment).toContainText(title);
  await moment.getByRole("button", { name: "Nice!" }).click();
  await expect(moment).toBeHidden();
}
