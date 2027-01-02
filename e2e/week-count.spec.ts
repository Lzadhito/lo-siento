import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

test("Home counts the days this week, offline, with no fixed days (FB-100)", async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await completeSetup(page);

  // Onboarding picked Mon, Wed, Fri: the count shows, the day names don't.
  const card = page.getByLabel("Workout days");
  await expect(card).toContainText("0 of 3 days this week");
  await expect(card).toContainText("Today is a good day for a workout.");
  await expect(card.getByRole("button")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
