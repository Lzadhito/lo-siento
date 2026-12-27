import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-062: a calf raise in Legs & glutes, and a Calves group in Swap, offline. SHOTS=dir saves screenshots for review.
test("calves are in Legs & glutes and in Swap (FB-062)", async ({ page, context }) => {
  const shot = async (name: string) => {
    if (!process.env.SHOTS) return;
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
  };
  await page.setViewportSize({ width: 360, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);

  await page.goto("/today");
  await page.getByTestId("session-picker").getByRole("radio", { name: "Legs & glutes" }).check();
  await page.getByRole("button", { name: "Start session" }).click();
  const card = page.getByRole("article", { name: "Standing calf raise", exact: true });
  await expect(card.getByRole("heading", { name: "Calves" })).toBeVisible();
  await card.scrollIntoViewIfNeeded();
  await shot("session-calves");

  await card.getByRole("button", { name: "Swap" }).click();
  const sheet = page.getByRole("dialog", { name: "Swap Standing calf raise" });
  for (const name of ["Single-leg calf raise", "Dumbbell calf raise", "Leg press calf raise", "Seated calf raise"]) {
    await expect(sheet.getByRole("button", { name: `Use ${name}` })).toBeAttached();
  }
  await sheet.getByRole("button", { name: "Show Seated calf raise" }).click();
  // The drawing loads without signal.
  await expect.poll(() => sheet.getByRole("img", { name: /^Seated calf raise/ }).locator("img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await shot("swap-calves");
  await sheet.getByRole("button", { name: "Use Seated calf raise" }).click();
  await expect(page.getByRole("article", { name: "Seated calf raise", exact: true }).getByLabel("Set 1 weight in kg")).toHaveValue(/^(10|20)$/);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
