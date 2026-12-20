import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-024: pick a ready-made focus session on /today, offline. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

test("pick a focus session on Today and start it offline (FB-024)", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/today");
  const picker = page.getByTestId("session-picker");
  await expect(picker.getByRole("radio", { name: /^Recommended: Session A/ })).toBeChecked();
  if (shots) {
    await page.waitForTimeout(800);
    await picker.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${shots}/picker.png` });
  }
  await picker.getByRole("radio", { name: /^Chest/ }).check();
  await expect(page.getByTestId("brief-title")).toHaveText("Chest");
  if (shots) {
    await page.getByTestId("brief-title").scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${shots}/brief-chest.png` });
  }
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByRole("heading", { name: "Chest", exact: true })).toBeVisible();
  await expect(page.getByRole("article", { name: "Incline push-up on a bench", exact: true })).toBeAttached();
  if (shots) {
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${shots}/session-chest.png` });
  }
});
