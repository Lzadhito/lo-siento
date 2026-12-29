import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

test("no training days: Home names a good day instead of a plan (FB-058)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  await completeSetup(page, []);
  const card = page.getByLabel("Week plan");
  await expect(card.getByText("Today is a good day for a workout.")).toBeVisible();
  await expect(card.getByRole("button", { name: "Plan your week? (optional)" })).toBeVisible();
  await expect(page.getByLabel("This week")).toContainText("0 of 2 this week");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("one-page onboarding fits 360 px, keeps answers offline, and ends on the first-session card", async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);

  const go = page.getByRole("button", { name: "Let's go" });
  const fits = async () => {
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(360);
  };

  await expect(page.getByRole("heading", { name: "Your throne is waiting" })).toBeVisible();
  await fits();
  // Everything missing: the messages fit next to each other too.
  await go.click();
  await expect(page.getByText("Pick one")).toBeVisible();
  await expect(page.getByText("Pick at least one")).toBeVisible();
  await expect(page.getByLabel("Nickname")).toBeFocused();
  await fits();

  await page.getByLabel("Nickname").fill("Sari");
  await page.getByLabel("Birth year").fill("1993");
  // FB-076: the first stop is done, so the avatar walks to the second.
  await expect(page.locator("[data-stop]").first()).toHaveAttribute("data-stop", "done");
  await expect(page.locator("[data-stop]").nth(1)).toHaveAttribute("data-stop", "here");
  // Short answers share a row.
  const [name, year] = [await page.getByLabel("Nickname").boundingBox(), await page.getByLabel("Birth year").boundingBox()];
  expect(year!.x).toBeGreaterThan(name!.x + name!.width);
  await page.getByRole("button", { name: "Female" }).click();
  await expect(page.getByLabel("Pregnant or breastfeeding")).not.toBeChecked();

  // Closed halfway: the answers are still there, even offline.
  await page.reload();
  await expect(page.getByLabel("Nickname")).toHaveValue("Sari");
  await expect(page.getByRole("button", { name: "Female" })).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Height (cm)").fill("155");
  await page.getByLabel("Weight (kg)").fill("62");
  await page.getByRole("button", { name: "Gym", exact: true }).click();
  for (const day of ["Tue", "Sat"]) await page.getByRole("button", { name: day, exact: true }).click();
  await page.getByRole("button", { name: "Back problems" }).click();
  await expect(page.getByText("isn't medical advice")).toBeVisible();
  await page.getByLabel("Remind me at").selectOption("18");
  await page.getByLabel("3rd workout treat").fill("New socks");
  await expect(page.locator("[data-arrived]")).toBeVisible();
  await fits();
  await go.click();

  const first = page.getByLabel("This week");
  await expect(first.getByRole("link", { name: "Start your first session" })).toBeVisible();
  await fits();
  await expect(page.getByTestId("path-next")).toHaveText("3 more to: New socks");
  // Onboarding answered the screening, so the session opens with the everyday check only.
  await page.goto("/today");
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByRole("heading", { name: "Quick check", exact: true })).toBeVisible();
});
