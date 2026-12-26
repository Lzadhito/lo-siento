import { test, expect, type Page } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-019: barbell sessions and back-safe moves, offline. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;
const shot = async (page: Page, name: string) => {
  if (!shots) return;
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${shots}/${name}.png` });
};

test("Barbell for everyone, Powerlifting by level, hidden with back-safe moves (FB-019)", async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);

  // A new person: Barbell is there, Powerlifting waits.
  await page.goto("/today");
  const picker = page.getByTestId("session-picker");
  await expect(picker.getByRole("radio", { name: "Powerlifting" })).toBeDisabled();
  await expect(page.getByText("Powerlifting opens after your first 4 weeks.")).toBeVisible();
  await picker.getByRole("radio", { name: "Barbell" }).check();
  await expect(page.getByTestId("brief-title")).toHaveText("Barbell");
  await page.getByTestId("brief-title").scrollIntoViewIfNeeded();
  await shot(page, "today-barbell");

  // Going strong: open right away.
  await page.goto("/profile");
  await page.getByRole("radio", { name: /Going strong/ }).check();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.goto("/today");
  await expect(picker.getByRole("radio", { name: "Powerlifting" })).toBeEnabled();

  // Back-safe moves on: gone, and off again: back.
  await page.goto("/settings");
  const toggle = page.getByRole("switch", { name: "Back-safe moves" });
  await toggle.check();
  await shot(page, "settings-back-safe");
  await page.goto("/today");
  await expect(picker.getByRole("radio", { name: "Barbell" })).toBeVisible();
  await expect(picker.getByRole("radio", { name: "Powerlifting" })).toHaveCount(0);
  await page.goto("/settings");
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await page.goto("/today");
  await picker.getByRole("radio", { name: "Powerlifting" }).check();
  await expect(page.getByTestId("brief-title")).toHaveText("Powerlifting");
  await page.getByTestId("brief-title").scrollIntoViewIfNeeded();
  await shot(page, "today-powerlifting");

  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByRole("heading", { name: "Powerlifting", exact: true })).toBeVisible();
  const bench = page.getByRole("article", { name: "Barbell bench press", exact: true });
  await bench.scrollIntoViewIfNeeded();
  await expect(bench.getByLabel("Set 1 weight in kg")).toHaveValue("20");
  await expect(bench.getByText("Weight includes the bar.")).toBeVisible();
  await bench.getByRole("button", { name: "Set 1 heavier" }).click();
  await expect(bench.getByLabel("Set 1 weight in kg")).toHaveValue("22.5");
  await shot(page, "session-bench");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
