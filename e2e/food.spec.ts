import { test, expect } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

test("food logging and weight work offline at 390 px", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await completeSetup(page);

  await page.getByRole("navigation", { name: "Journey" }).getByRole("link", { name: "Food" }).click();
  await expect(page.getByText("Left today")).toBeVisible();

  // Known food: type three letters, pick, confirm the amount. Well under 15 seconds.
  const started = Date.now();
  await page.getByLabel("Search food").fill("tem");
  await page.getByRole("button", { name: "Pick Tempe goreng" }).click();
  await expect(page.getByLabel("Grams", { exact: true })).toHaveValue("40");
  await page.getByRole("button", { name: "Log it" }).click();
  await expect(page.getByRole("button", { name: "Remove Tempe goreng" })).toBeVisible();
  expect(Date.now() - started).toBeLessThan(15_000);
  await celebrate(page, "First meal logged");

  // Free text with no numbers waits for an estimate.
  await page.getByLabel("What did you eat?").fill("Nasi uduk");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("1 entry is waiting for an estimate.")).toBeVisible();

  // Typed numbers can become a one-tap my food.
  await page.getByLabel("What did you eat?").fill("Oatmeal");
  await page.getByLabel("kcal (optional)").fill("150");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("button", { name: "Save Oatmeal as my food" }).click();
  await page.getByRole("button", { name: "Log Oatmeal" }).click();
  await expect(page.getByRole("button", { name: "Remove Oatmeal" })).toHaveCount(2);

  await page.reload();
  await expect(page.getByRole("button", { name: "Remove Tempe goreng" })).toBeVisible();

  await page.getByRole("link", { name: "Weight and waist" }).click();
  await page.getByLabel("Weight (kg)").fill("75.4");
  await page.getByRole("button", { name: "Save for today" }).click();
  await expect(page.getByRole("list", { name: "Weekly averages" }).getByText("75.4 kg")).toBeVisible();
});

test("warteg plate is built and logged offline at 390 px", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await completeSetup(page);

  await page.getByRole("navigation", { name: "Journey" }).getByRole("link", { name: "Food" }).click();
  await page.getByRole("link", { name: "Warteg mode" }).click();
  await page.getByLabel(/Nasi putih, half/).check();
  await page.getByLabel(/Tempe goreng/).check();
  await page.getByLabel(/Sayur bening/).check();
  await expect(page.getByLabel("Your plate")).toContainText("305 kcal");
  await page.getByRole("button", { name: "Log this plate" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Logged" })).toBeVisible();
  await celebrate(page, "First meal logged");

  await page.getByRole("link", { name: "Back to food" }).click();
  await expect(page.getByText("Nasi putih, half, Tempe goreng, Sayur bening")).toBeVisible();
});
