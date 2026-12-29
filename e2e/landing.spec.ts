import { test, expect } from "@playwright/test";
import { completeSetup, landingTitle, passLanding } from "./helpers";

// openspec landing-page. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

for (const width of [360, 390, 430])
  test(`landing page fits ${width} px, its buttons can be tried, and it leads to setup and sign in`, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    await page.goto("/");
    await expect(page).toHaveURL(/\/welcome$/);
    await expect(landingTitle(page)).toBeVisible();
    await expect(page.getByRole("link", { name: "Start your quest" }).first()).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (shots) await page.screenshot({ path: `${shots}/landing-${width}.png`, fullPage: true });

    await page.getByRole("button", { name: "Poke Rio" }).click();
    await expect(page.getByRole("button", { name: "Poked!" })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "High five: Sam finished a workout" }).click();
    await expect(page.getByRole("button", { name: "High five: Sam finished a workout" })).toContainText("Sent");

    await page.getByRole("link", { name: "Have an account? Sign in" }).first().click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/");
    await passLanding(page);
    await expect(page).toHaveURL(/\/setup$/);
  });

test("opened from the home screen, someone new goes straight to setup", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your throne is waiting" })).toBeVisible();
});

test("someone with a profile opens on Home, and can still look at the page", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/settings");
  await page.getByLabel("Dark mode").check();
  await page.goto("/welcome");
  await expect(landingTitle(page)).toBeVisible();
  if (shots) await page.screenshot({ path: `${shots}/landing-dark.png`, fullPage: true });
  await page.getByRole("link", { name: "Start your quest" }).first().click();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
});

test("every picture loads offline after one visit, and nothing comes from another site", async ({ page, context }) => {
  const others: string[] = [];
  page.on("request", (r) => new URL(r.url()).hostname !== "localhost" && !r.url().startsWith("data:") && others.push(r.url()));
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(landingTitle(page)).toBeVisible();
  await expect.poll(() => page.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).length)).toBe(0);
  expect(others).toEqual([]);
});
