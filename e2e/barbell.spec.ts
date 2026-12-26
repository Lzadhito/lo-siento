import { test, expect, type Page } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-019: barbell sessions, and every lift in Swap with its back pain chip, offline. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;
const shot = async (page: Page, name: string) => {
  if (!shots) return;
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${shots}/${name}.png` });
};

test("Barbell and Powerlifting for everyone, and the squat is in Swap with a chip (FB-019)", async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);

  // Both picks are open on day one.
  await page.goto("/today");
  const picker = page.getByTestId("session-picker");
  await picker.getByRole("radio", { name: "Barbell" }).check();
  await expect(page.getByTestId("brief-title")).toHaveText("Barbell");
  await expect(page.getByTestId("session-card").getByText("Not safe for back pain")).toHaveCount(0);
  await picker.getByRole("radio", { name: "Powerlifting" }).check();
  await expect(page.getByTestId("brief-title")).toHaveText("Powerlifting");
  await expect(page.getByTestId("session-card").getByText("Not safe for back pain")).toHaveCount(3);
  await page.getByTestId("session-carousel").scrollIntoViewIfNeeded();
  await shot(page, "today-powerlifting");

  // The usual session: swap the leg press for the squat.
  await picker.getByRole("radio", { name: "Recommended" }).check();
  await page.getByRole("button", { name: "Start session" }).click();
  await page.getByRole("article", { name: "Leg press", exact: true }).getByRole("button", { name: "Swap" }).click();
  const sheet = page.getByRole("dialog", { name: "Swap Leg press" });
  await sheet.getByRole("button", { name: "Show Barbell back squat" }).click();
  await expect(sheet.getByText("Not safe for back pain").first()).toBeInViewport();
  await shot(page, "swap-squat");
  // The other lifts are in their own muscle groups.
  for (const [group, lift] of [["Chest", "Barbell bench press"], ["Shoulders", "Barbell shoulder press"], ["Glutes & hamstrings", "Barbell deadlift"], ["Upper back", "Bent-over barbell row"]] as const) {
    await sheet.getByLabel("Muscle group").selectOption(group);
    await expect(sheet.getByRole("button", { name: `Use ${lift}` })).toBeAttached();
  }
  await sheet.getByLabel("Muscle group").selectOption("Legs");
  await sheet.getByRole("button", { name: "Use Barbell back squat" }).click();
  const squat = page.getByRole("article", { name: "Barbell back squat", exact: true });
  await expect(squat.getByText("Not safe for back pain")).toBeVisible();
  await expect(squat.getByLabel("Set 1 weight in kg")).toHaveValue("20");
  await expect(squat.getByText("Weight includes the bar.")).toBeVisible();
  await squat.scrollIntoViewIfNeeded();
  await shot(page, "session-squat");
  // FB-044: the shoulder press on the Smith machine, with the plates-only note.
  await squat.getByRole("button", { name: "Swap" }).click();
  const again = page.getByRole("dialog", { name: "Swap Barbell back squat" });
  await again.getByLabel("Muscle group").selectOption("Shoulders");
  await again.getByRole("button", { name: "Show Smith machine shoulder press" }).click();
  await shot(page, "swap-smith");
  await again.getByRole("button", { name: "Use Smith machine shoulder press" }).click();
  const press = page.getByRole("article", { name: "Smith machine shoulder press", exact: true });
  await expect(press.getByLabel("Set 1 weight in kg")).toHaveValue("10");
  await expect(press.getByText("Count the plates on both sides, not the bar.")).toBeVisible();
  await expect(press.getByText("Not safe for back pain")).toHaveCount(0);
  await press.scrollIntoViewIfNeeded();
  await shot(page, "session-smith");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
