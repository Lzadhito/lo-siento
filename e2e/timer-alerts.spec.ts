import { test, expect } from "@playwright/test";
import { completeSetup, startLink } from "./helpers";

// FB-070: sound and vibration when a timer is up, offline. SHOTS=dir saves screenshots, SHOTS_DARK=1 in the dark theme.
const shots = process.env.SHOTS;
const look = process.env.SHOTS_DARK ? "dark" : "light";

test.use({ viewport: { width: 360, height: 780 }, deviceScaleFactor: shots ? 2 : 1 });

test("the end of a rest rings and vibrates, and Settings turns it off (FB-070)", async ({ page, context }) => {
  // Real Web Audio; only what a test can't feel or answer is recorded.
  await page.addInitScript(() => {
    const w = window as unknown as { buzzes: number; notes: number };
    w.buzzes = 0;
    w.notes = 0;
    navigator.vibrate = () => ((w.buzzes += 1), true);
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (at) {
      this.addEventListener("ended", () => (w.notes += 1));
      start.call(this, at);
    };
    const s = window as unknown as { alarms: number[]; hide: (h: boolean) => void };
    s.alarms = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.muted) this.addEventListener("playing", () => s.alarms.push(Math.round(this.duration)), { once: true });
      return play.call(this);
    };
    let hidden = false;
    Object.defineProperty(Document.prototype, "visibilityState", { get: () => (hidden ? "hidden" : "visible") });
    s.hide = (h) => {
      hidden = h;
      document.dispatchEvent(new Event("visibilitychange"));
    };
    Object.defineProperty(Notification, "permission", { get: () => "default" });
  });
  const heard = () => page.evaluate(() => ({ buzzes: (window as never as { buzzes: number }).buzzes, notes: (window as never as { notes: number }).notes }));
  const shot = async (name: string) => {
    if (shots) await page.screenshot({ path: `${shots}/${look}-${name}.png` });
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
  await page.getByRole("link", { name: startLink }).click();
  await page.getByRole("button", { name: "Start session" }).click();
  await page.getByRole("button", { name: "Log set 1" }).first().click();
  const rest = page.getByRole("timer", { name: "Rest" });
  await expect(rest).toContainText("Buzz me outside the app too?");
  await page.waitForTimeout(shots ? 700 : 0);
  await shot("rest-ask");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await rest.getByRole("button", { name: "No" }).click();
  await expect(rest).not.toContainText("Buzz me");
  await shot("rest");
  expect(await heard()).toEqual({ buzzes: 0, notes: 0 });
  // The audio clock can't be sped up, so this waits out one real rest.
  test.setTimeout(200_000);
  await expect(rest).toBeHidden({ timeout: 65_000 });
  await expect.poll(heard).toEqual({ buzzes: 1, notes: 3 });
  const alarms = () => page.evaluate(() => (window as never as { alarms: number[] }).alarms);
  expect(await alarms()).toEqual([]);

  // Off screen, the next rest (another exercise) ends with the long alarm, long enough to pause another app.
  await page.getByRole("button", { name: "Log set 1" }).first().click();
  await expect(rest).toBeVisible();
  await page.evaluate(() => (window as never as { hide: (h: boolean) => void }).hide(true));
  await expect.poll(alarms, { timeout: 70_000 }).toEqual([8]);
  await page.evaluate(() => (window as never as { hide: (h: boolean) => void }).hide(false));

  await page.goto("/settings");
  const toggle = page.getByRole("switch", { name: /Timer sound and vibration/ });
  await expect(toggle).toBeChecked();
  await toggle.scrollIntoViewIfNeeded();
  await shot("settings");
  await toggle.uncheck();
  await page.reload();
  await expect(toggle).not.toBeChecked();
  // Turning it back on plays it once.
  await toggle.check();
  await expect.poll(heard).toEqual({ buzzes: 1, notes: 3 });
});
