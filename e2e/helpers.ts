import { expect, type Page } from "@playwright/test";

/** Before the first session the Home button says "first"; after, "today's". */
export const startLink = /Start (today's|your first) session/;

/** Walks first-run onboarding with a sample person. Expects the Welcome step to be showing. */
export async function completeSetup(page: Page) {
  await expect(page.getByRole("heading", { name: "Hey, welcome!" })).toBeVisible();
  await page.getByRole("button", { name: "Let's set you up" }).click();
  await expect(page.getByLabel("Name")).toHaveValue("");
  await page.getByLabel("Name").fill("Budi");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Male", exact: true }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Birth year").fill("1990");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Height (cm)").fill("167");
  await page.getByLabel("Weight (kg)").fill("76");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("heading", { name: "Quick body check" })).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  for (const day of ["Mon", "Wed", "Fri"]) await page.getByRole("button", { name: day, exact: true }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("heading", { name: "Where are you starting?" })).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Skip" }).click(); // reminders
  await expect(page.getByRole("heading", { name: /Pick a treat/ })).toBeVisible();
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByRole("button", { name: "Let's go" }).click();
  await expect(page.getByRole("heading", { name: "Side Quest" })).toBeVisible();
}

/** cp11: something new unlocked. Checks the reward moment names it, then closes it. */
export async function celebrate(page: Page, title: string) {
  const moment = page.getByRole("dialog", { name: "Reward moment" });
  await expect(moment).toContainText(title);
  await moment.getByRole("button", { name: "Nice!" }).click();
  await expect(moment).toBeHidden();
}
