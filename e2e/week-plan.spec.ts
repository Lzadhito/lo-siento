import { test, expect } from "@playwright/test";
import { completeSetup, startLink } from "./helpers";

test("change the week plan on Today's session page, offline, and it stays after a reload (FB-006)", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await completeSetup(page);
  await page.getByRole("link", { name: startLink }).click();

  // Onboarding already planned Mon, Wed, Fri; change it here.
  const card = page.getByLabel("Week plan");
  await card.getByRole("button", { name: "Change plan" }).click();
  const days = card.getByRole("group", { name: "Days" });
  await days.getByRole("button", { name: "Sat" }).click();
  await days.getByRole("button", { name: "Sun" }).click();
  await expect(days.getByRole("button", { name: "Sun" })).toHaveAttribute("aria-pressed", "true");
  await card.getByRole("button", { name: "Done" }).click();
  await expect(card.getByRole("button", { name: "Change plan" })).toBeVisible();

  await page.reload();
  await expect(page.getByLabel("Week plan").getByRole("button", { name: "Change plan" })).toBeVisible();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(page.viewportSize()!.width);
});
