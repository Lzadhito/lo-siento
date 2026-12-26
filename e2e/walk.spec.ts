import { test, expect } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

// FB-048: someone who only walks, offline. SHOTS=dir saves screenshots for review, SHOTS_DARK=1 in the dark theme.
const shots = process.env.SHOTS;
const look = process.env.SHOTS_DARK ? "dark" : "light";

test.use({ viewport: { width: 360, height: 780 }, deviceScaleFactor: shots ? 2 : 1 });

test("a 15-minute walk offline counts, moves the path and brings the next reward closer (FB-048)", async ({ page, context }) => {
  const shot = async (name: string) => {
    if (!shots) return;
    await page.clock.runFor(700);
    await page.screenshot({ path: `${shots}/${look}-${name}.png` });
  };
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.clock.install();
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  if (look === "dark") {
    await page.goto("/settings");
    await page.getByLabel("Dark mode").check();
  }
  await context.setOffline(true);
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto("/achievements");
  await page.getByLabel("Step 3", { exact: true }).fill("Foot massage");
  await page.getByRole("button", { name: "Save reward for Step 3" }).click();
  await page.getByRole("button", { name: "Done editing rewards" }).click();
  await expect(page.getByLabel("Rewards", { exact: true }).getByText("Foot massage")).toBeVisible();
  await page.goto("/");
  await expect(page.getByTestId("path-next")).toHaveText("3 more to: Foot massage");
  await page.getByRole("link", { name: "Walk 15 min" }).click();
  await expect(page.getByRole("radio", { name: "15 min" })).toBeChecked();
  // Swiping or tapping a tab picks what you do; the picture follows.
  await page.getByRole("tab", { name: "Bike" }).click();
  await expect(page.getByRole("tab", { name: "Bike" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("img", { name: "Bike, moving from start to end" })).toBeInViewport({ ratio: 0.99 });
  await shot("bike");
  await page.getByRole("region", { name: "What" }).evaluate((el) => el.scrollTo({ left: 0 }));
  await expect(page.getByRole("tab", { name: "Walk" })).toHaveAttribute("aria-selected", "true");
  await fits();
  await shot("walk");
  // The longest walk leaves the least room for the warm-up and cool-down labels.
  await page.getByRole("radio", { name: "30 min" }).check();
  const plan = page.getByLabel("Plan", { exact: true });
  for (const box of [plan, ...(await plan.getByRole("listitem").all())]) {
    expect(await box.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
  }
  await fits();
  await shot("walk-30");
  await page.getByRole("radio", { name: "15 min" }).check();

  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Warm up");
  await page.clock.fastForward("06:00");
  await expect(page.getByRole("status")).toHaveText("Brisk");
  await fits();
  await shot("timer");
  // The timer reads the clock, so a reload keeps it.
  await page.reload();
  await page.clock.fastForward("09:30");
  await expect(page.getByText("Counts as a workout ✓")).toBeVisible();
  await page.getByRole("button", { name: "Finish" }).click();
  await page.getByRole("radio", { name: "Good" }).check();
  await shot("sheet");
  await page.getByRole("button", { name: "Save", exact: true }).click();

  const moment = page.getByRole("dialog", { name: "Reward moment" });
  await expect(moment).toContainText("Step 1!");
  await shot("moment");
  await celebrate(page, "First workout");
  await expect(page.getByText("1 of 3 this week")).toBeVisible();
  await expect(page.getByTestId("path-next")).toHaveText("2 more to: Foot massage");
  await fits();
  await page.clock.runFor(5000);
  await page.getByLabel("Your path").scrollIntoViewIfNeeded();
  await shot("home");
});
