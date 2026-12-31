import { test, expect } from "@playwright/test";
import { completeSetup, startLink } from "./helpers";

// FB-074: a countdown for moves done by time, offline. SHOTS=dir saves screenshots, SHOTS_DARK=1 in the dark theme.
const shots = process.env.SHOTS;
const look = process.env.SHOTS_DARK ? "dark" : "light";

test.use({ viewport: { width: 360, height: 780 }, deviceScaleFactor: shots ? 2 : 1 });

test("a carry counts down and logs itself, and a core hold runs both sides (FB-074)", async ({ page, context }) => {
  test.setTimeout(90_000); // real seconds
  const shot = async (name: string) => {
    if (!shots) return;
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${shots}/${look}-${name}.png` });
  };
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  if (look === "dark") {
    await page.goto("/settings");
    await page.getByLabel("Dark mode").check();
    await page.goto("/");
  }
  await context.setOffline(true);
  await page.goto("/"); // from the service worker, so photos show offline
  await page.getByRole("link", { name: startLink }).click();
  // Full body has no carry, so take the Upper body day, which ends with one.
  await page.getByRole("button", { name: "Packages", exact: true }).click();
  await page.getByRole("dialog", { name: "Pick a package" }).getByRole("button", { name: "Upper body" }).click();
  await page.getByRole("button", { name: "Start session" }).click();

  const bar = page.getByRole("timer", { name: "Exercise timer" });
  await page.getByRole("tab", { name: "Farmer carry" }).click();
  const carry = page.getByRole("article", { name: "Farmer carry" });
  await carry.getByRole("button", { name: "Start timer: set 1, 30 s" }).scrollIntoViewIfNeeded();
  await shot("carry");
  await carry.getByRole("button", { name: "Start timer: set 1, 30 s" }).click();
  await expect(bar).toContainText("Get ready");
  await shot("carry-ready");
  await expect(bar.getByRole("button", { name: "Done" })).toBeVisible({ timeout: 7_000 });
  await shot("carry-go");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await bar.getByRole("button", { name: "Done" }).click();
  await expect(carry.getByRole("button", { name: /^Set 1 logged/ })).toBeVisible();
  await expect(page.getByRole("timer", { name: "Rest" })).toBeVisible();
  await expect(bar).toBeHidden();

  // A core hold takes the rest's place and runs both sides without a tap.
  const core = page.getByRole("article", { name: "Core" });
  await core.getByRole("tab", { name: "Bird dog" }).click();
  const start = core.getByRole("button", { name: "Start timer: Bird dog, 10 s each side" });
  await start.scrollIntoViewIfNeeded();
  await shot("core");
  await start.click();
  await expect(page.getByRole("timer", { name: "Rest" })).toBeHidden();
  await bar.getByRole("button", { name: "Go now" }).click();
  await expect(bar).toContainText("side 1 of 2");
  await shot("core-side");
  await expect(bar).toContainText("Switch sides", { timeout: 12_000 });
  await expect(bar).toContainText("side 2 of 2", { timeout: 7_000 });
  await expect(bar).toBeHidden({ timeout: 12_000 });
  await page.getByRole("tab", { name: "Warm-up" }).click();
  await shot("warmup");
});
