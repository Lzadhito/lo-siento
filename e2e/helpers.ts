import { expect, type Page } from "@playwright/test";

/** Runs first-run setup with a sample person. Expects the setup screen to be showing. */
export async function completeSetup(page: Page) {
  await expect(page.getByRole("heading", { name: "Who is using this phone?" })).toBeVisible();
  await expect(page.getByLabel("Name")).toHaveValue("");
  await page.getByLabel("Name").fill("Budi");
  await page.getByLabel("Sex").selectOption("M");
  await page.getByLabel("Birth year").fill("1990");
  await page.getByLabel("Height (cm)").fill("167");
  await page.getByLabel("Weight (kg)").fill("76");
  await page.getByLabel("Sessions per week").fill("3");
  await page.getByRole("button", { name: "Save and start" }).click();
  await expect(page.getByRole("heading", { name: "Lo Siento" })).toBeVisible();
}

/** cp11: something new unlocked. Checks the reward moment names it, then closes it. */
export async function celebrate(page: Page, title: string) {
  const moment = page.getByRole("dialog", { name: "Reward moment" });
  await expect(moment).toContainText(title);
  await moment.getByRole("button", { name: "Nice!" }).click();
  await expect(moment).toBeHidden();
}
