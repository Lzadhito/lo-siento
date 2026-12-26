import { test, expect } from "@playwright/test";

test("onboarding fits 360 px at every step, resumes offline, and ends on the first-session card", async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);

  const next = page.getByRole("button", { name: "Next" });
  const fits = async () => {
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(360);
  };

  await expect(page.getByRole("heading", { name: "Hey, welcome!" })).toBeVisible();
  await fits();
  await page.getByRole("button", { name: "Let's set you up" }).click();
  await page.getByLabel("Name").fill("Sari");
  await expect(next).toBeInViewport({ ratio: 1 });
  await next.click();
  await page.getByRole("button", { name: "Female" }).click();
  await expect(page.getByLabel("Pregnant or breastfeeding")).not.toBeChecked();
  await fits();
  await next.click();
  await page.getByLabel("Birth year").fill("1993");
  await next.click();

  // Closed halfway: opens again on the same step, even offline.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Height and weight" })).toBeVisible();
  await page.getByLabel("Height (cm)").fill("155");
  await page.getByLabel("Weight (kg)").fill("62");
  await fits();
  await next.click();
  await page.getByLabel("Back problems").check();
  await expect(page.getByText("isn't medical advice")).toBeVisible();
  await fits();
  await next.click();
  for (const day of ["Tue", "Sat"]) await page.getByRole("button", { name: day, exact: true }).click();
  await expect(page.getByText("2 sessions a week.")).toBeVisible();
  await fits();
  await next.click();
  await fits();
  await next.click();
  await expect(page.getByRole("heading", { name: "Want a reminder?" })).toBeVisible();
  await fits();
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByLabel("My treat").fill("New socks");
  await fits();
  await next.click();
  await expect(page.getByRole("heading", { name: "You're all set, Sari!" })).toBeVisible();
  await page.getByRole("button", { name: "Let's go" }).click();

  const first = page.getByLabel("First session");
  await expect(first.getByRole("link", { name: "Start your first session" })).toBeVisible();
  await fits();
  await expect(page.getByTestId("path-next")).toHaveText("3 more to: New socks");
  // Onboarding answered the screening, so the session opens with the everyday check only.
  await page.goto("/today");
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByRole("heading", { name: "Quick check", exact: true })).toBeVisible();
});
