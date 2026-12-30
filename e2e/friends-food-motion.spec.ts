import { expect, test, type Page } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

/** FB-087: Friends and Food move, and moving never gets in the way of a tap. Friends is in friends-motion.spec.ts. */
async function openFood(page: Page) {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await completeSetup(page);
  await page.goto("/food");
  await expect(page.getByText("Left today")).toBeVisible();
}
const left = (page: Page) => page.locator('[aria-label="Today"] p.text-4xl');
/** Meals that flew, counted as they leave. */
const watchFlights = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { flights: number };
    w.flights = 0;
    new MutationObserver((all) => all.forEach((m) => m.addedNodes.forEach((n) => (n as Element).classList?.contains("motion-fly") && w.flights++))).observe(document.body, { childList: true });
  });
const flights = (page: Page) => page.evaluate(() => (window as unknown as { flights: number }).flights);

async function log(page: Page, food: string) {
  await page.getByLabel("Search food").fill(food.slice(0, 3));
  await page.getByRole("button", { name: `Pick ${food}`, exact: true }).click();
  await page.getByRole("button", { name: "Log it" }).click();
}

for (const dark of [false, true]) {
  test(`a meal flies, the number rolls and settles, a removed one gives it back, ${dark ? "dark" : "light"}`, async ({ page }) => {
    await openFood(page);
    if (dark) {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
      await page.goto("/food");
    }
    const start = await left(page).textContent();
    await watchFlights(page);
    await log(page, "Tempe goreng");
    await celebrate(page, "First meal logged");
    await expect(left(page)).not.toHaveText(start!);
    const one = await left(page).textContent();
    expect(await flights(page)).toBe(1);

    // Two quick ones: both are logged, and the number ends where it should.
    await page.getByLabel("What did you eat?").fill("Soup");
    await page.getByLabel("kcal (optional)").fill("100");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await page.getByLabel("What did you eat?").fill("Nasi uduk");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.locator(".meal-new", { hasText: "Nasi uduk" })).toBeVisible();
    await expect(page.locator(".waiting-dots")).toHaveCount(1);
    await expect(left(page)).toHaveText(`${parseInt(one!) - 100} kcal`);

    await page.getByRole("button", { name: "Remove Soup" }).click();
    await expect(left(page)).toHaveText(one!);
    // The entries end up right under each other: nothing is left shifted by the drop-in or the gap closing.
    const rows = page.getByRole("list", { name: "Today's food" }).getByRole("listitem");
    await expect.poll(async () => Math.round((await rows.nth(1).boundingBox())!.y - (await rows.nth(0).boundingBox())!.y - (await rows.nth(0).boundingBox())!.height)).toBeLessThanOrEqual(1);
    // Nothing is left flying over the page, and nothing is wider than the phone.
    await expect(page.locator(".motion-fly")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${dark ? "dark" : "light"}-food.png`, fullPage: true });

    // Coming back to the page replays nothing.
    await page.reload();
    await expect(page.getByRole("button", { name: "Remove Nasi uduk" })).toBeVisible();
    await expect(page.locator(".meal-new")).toHaveCount(0);
  });
}

test("reduced motion: Food stands still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openFood(page);
  await watchFlights(page);
  await log(page, "Tempe goreng");
  await celebrate(page, "First meal logged");
  await page.getByLabel("What did you eat?").fill("Nasi uduk");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".waiting-dots")).toBeVisible();
  expect(await flights(page)).toBe(0);
  const moving = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").map((a) => `${(a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? "script"} on ${((a.effect as KeyframeEffect).target as Element).className}`));
  await expect.poll(moving).toEqual([]);
});
