import { test, expect } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

// FB-052: two optional questions after a workout, offline. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

for (const dark of [false, true]) {
  test(`answers after a workout change the next one (${dark ? "dark" : "light"})`, async ({ page, context }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await completeSetup(page);
    if (dark) {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
    }
    await context.setOffline(true);
    await page.goto("/today");
    await page.getByRole("button", { name: "Start session" }).click();
    const card = page.getByRole("article", { name: "Machine chest press", exact: true });
    for (const n of [1, 2]) await card.getByRole("button", { name: `Log set ${n}` }).click();
    const bridge = page.getByRole("article", { name: "Glute bridge", exact: true });
    if (await bridge.count()) await bridge.getByRole("button", { name: "Log set 1" }).click();
    await page.getByRole("button", { name: "Finish session" }).click();
    await celebrate(page, "First workout");

    const easy = page.getByRole("group", { name: "Anything feel too easy?" });
    await easy.getByRole("button", { name: "Machine chest press" }).click();
    const next = page.getByRole("group", { name: "What do you want to train next?" });
    await next.getByRole("button", { name: "Legs & glutes" }).click();
    await expect(next.getByRole("button", { name: "Legs & glutes" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText(/^Machine chest press: .* kg (to|, )/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    if (shots) {
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${shots}/done-${dark ? "dark" : "light"}.png`, fullPage: true });
    }

    await page.goto("/today");
    await expect(page.getByTestId("brief-title")).toHaveText("Legs & glutes");
    await expect(page.getByTestId("picked-note")).toBeVisible();
    if (shots) {
      await page.evaluate(() => document.querySelector("[data-testid=session-card]")!.scrollIntoView());
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${shots}/today-${dark ? "dark" : "light"}.png` });
    }
  });
}
