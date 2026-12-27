import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-068: the Arms session and the new muscle groups in Swap, offline. SHOTS=dir saves screenshots for review.
test("arms can be trained, and Swap has the other new muscles (FB-068)", async ({ page, context }) => {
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
  await page.getByTestId("session-picker").getByRole("radio", { name: "Arms" }).check();
  await expect(page.getByTestId("brief-title")).toHaveText("Arms");
  await shot("today-arms");
  await page.getByRole("button", { name: "Start session" }).click();
  const curl = page.getByRole("article", { name: "Seated dumbbell curl", exact: true });
  await expect(curl.getByRole("heading", { name: "Biceps" })).toBeVisible();
  await expect(page.getByRole("article", { name: "Triceps pushdown", exact: true }).getByRole("heading", { name: "Triceps" })).toBeVisible();
  await curl.scrollIntoViewIfNeeded();
  await shot("session-arms");

  await curl.getByRole("button", { name: "Swap" }).click();
  const sheet = page.getByRole("dialog", { name: "Swap Seated dumbbell curl" });
  const group = sheet.getByRole("combobox");
  await expect(sheet.getByRole("button", { name: "Use Cable curl" })).toBeAttached();
  await shot("swap-biceps");
  for (const [name, move] of [["Triceps", "Close-grip bench press"], ["Upper traps", "Dumbbell shrug"], ["Outer hips", "Hip abduction machine"], ["Inner thighs", "Hip adduction machine"], ["Shins", "Wall toe raise"], ["Rear shoulders", "Face pull"], ["Side shoulders", "Seated lateral raise"]] as const) {
    await group.selectOption({ label: name });
    await expect(sheet.getByRole("button", { name: `Use ${move}` })).toBeAttached();
  }
  await shot("swap-side-shoulders");
  // The photo loads without signal.
  await expect.poll(() => sheet.locator("img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await sheet.getByRole("button", { name: "Use Seated lateral raise" }).click();
  await expect(page.getByRole("article", { name: "Seated lateral raise", exact: true }).getByLabel("Set 1 weight in kg")).toHaveValue(/^(2|4)$/);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
