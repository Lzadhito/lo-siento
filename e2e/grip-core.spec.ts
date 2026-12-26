import { test, expect, type Page } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-040: the Grip & core session and its swaps, offline. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;
const shot = async (page: Page, name: string) => {
  if (!shots) return;
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${shots}/${name}.png` });
};

test("pick Grip & core, log a hold, swap a carry for a wrist move (FB-040)", async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);

  await page.goto("/today");
  const picker = page.getByTestId("session-picker");
  await picker.getByRole("radio", { name: "Grip & core" }).check();
  await expect(page.getByTestId("brief-title")).toHaveText("Grip & core");
  await page.getByTestId("brief-title").scrollIntoViewIfNeeded();
  await shot(page, "today");
  await page.getByRole("button", { name: "Start session" }).click();

  const hang = page.getByRole("article", { name: "Dead hang", exact: true });
  await hang.scrollIntoViewIfNeeded();
  await expect(hang.getByText("aim for 20 seconds")).toBeVisible();
  await expect(hang.getByLabel("Weight in kg")).toHaveCount(0);
  await expect.poll(() => hang.locator("img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await shot(page, "hang");
  await hang.getByRole("button", { name: "Log set 1" }).click();
  await expect(hang.getByRole("button", { name: /Set 1 logged/ })).toBeVisible();

  const farmer = page.getByRole("article", { name: "Farmer carry", exact: true });
  await farmer.getByRole("button", { name: "Swap" }).click();
  const sheet = page.getByRole("dialog", { name: "Swap Farmer carry" });
  await expect(sheet.getByRole("button", { name: "Use Plate pinch" })).toBeAttached();
  // Not back-safe moves stay pickable, with a chip (FB-019).
  await expect(sheet.getByRole("button", { name: "Use Ab wheel, from the knees" })).toBeAttached();
  await expect(sheet.getByText("Not safe for back pain")).toHaveCount(2);
  await shot(page, "swap");
  await sheet.getByRole("button", { name: "Show Ab wheel, from the knees" }).click();
  await shot(page, "chip");
  await sheet.getByRole("button", { name: "Use Reverse wrist curl" }).click();
  const curl = page.getByRole("article", { name: "Reverse wrist curl", exact: true });
  await expect(curl.getByText("aim for 10 to 25 reps")).toBeVisible();
  await shot(page, "curl");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
