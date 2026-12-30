import { test, expect, type Page } from "@playwright/test";
import { completeSetup } from "./helpers";

/** FB-086: the workout page moves, and moving never gets in the way of a tap. */
const card = (page: Page, name: string) => page.getByRole("article", { name, exact: true });

async function startWorkout(page: Page, dark = false) {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await completeSetup(page);
  if (dark) {
    await page.goto("/settings");
    await page.getByLabel("Dark mode").check();
  }
  await page.goto("/today");
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByRole("heading", { name: "Warm-up, 5 minutes" })).toBeVisible();
}
const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
};
/** Names of the CSS animations that are running now. */
const running = (page: Page) => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").map((a) => (a as CSSAnimation).animationName ?? "script"));

for (const theme of ["light", "dark"] as const) {
  test(`a set, a rest and a finished section move, ${theme}`, async ({ page }) => {
    await startWorkout(page, theme === "dark");
    await card(page, "Warm-up").getByRole("button", { name: "Done, next" }).click();
    await expect(page.locator(".workout-bit").first()).toBeAttached();
    await shot(page, `${theme}-section`);
    // The confetti cleans up after itself.
    await expect(page.locator(".workout-bit")).toHaveCount(0);

    const legs = card(page, "Leg press");
    await legs.getByRole("button", { name: "Log set 1" }).click();
    await expect(legs.locator(".set-logged")).toHaveCount(1);
    await expect(legs.locator(".set-next")).toHaveCount(1);
    await shot(page, `${theme}-set`);
    const rest = page.getByRole("timer", { name: "Rest" });
    expect(await running(page)).toContain("timer-drain");

    // The bar is out of the way at once, while its picture still slides out.
    const hit = await rest.getByRole("button", { name: "Skip rest" }).evaluate(async (el: HTMLElement) => {
      const b = el.getBoundingClientRect();
      el.click();
      await new Promise((r) => requestAnimationFrame(r));
      return !!document.elementFromPoint(b.x + 5, b.y + 5)?.closest(".fixed");
    });
    expect(hit).toBe(false);
    await expect(page.getByText("Skip rest")).toHaveCount(0);

    // Correcting a set and closing the editor doesn't light the row up again.
    await legs.getByRole("button", { name: /^Set 1 logged/ }).click();
    await legs.getByRole("button", { name: "Cancel" }).click();
    await expect(legs.locator(".set-logged")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
}

test("a reload doesn't replay anything, and stopping for pain has no confetti", async ({ page }) => {
  await startWorkout(page);
  const legs = card(page, "Leg press");
  await legs.getByRole("button", { name: "Log set 1" }).click();
  await expect(legs.getByRole("button", { name: /^Set 1 logged/ })).toBeVisible();
  await page.reload();
  await expect(legs.getByRole("button", { name: /^Set 1 logged/ })).toBeVisible();
  await expect(page.locator(".set-logged")).toHaveCount(0);

  await page.evaluate(() => {
    const seen = (window as unknown as { bits: number });
    seen.bits = 0;
    new MutationObserver((all) => all.forEach((m) => m.addedNodes.forEach((n) => (n as Element).classList?.contains("workout-bit") && seen.bits++))).observe(document.body, { childList: true });
  });
  await legs.getByRole("button", { name: "Sharp pain? Stop this exercise" }).click();
  await expect(legs.getByText("✓ Done")).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { bits: number }).bits)).toBe(0);
});

test("reduced motion: the workout page stands still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startWorkout(page);
  await card(page, "Warm-up").getByRole("button", { name: "Done, next" }).click();
  await card(page, "Leg press").getByRole("button", { name: "Log set 1" }).click();
  await expect(page.getByRole("timer", { name: "Rest" })).toBeVisible();
  expect(await running(page)).toEqual([]);
  await expect(page.locator(".workout-bit")).toHaveCount(0);
});
