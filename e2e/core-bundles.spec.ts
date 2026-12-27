import { test, expect, type Page } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-064: swap the whole core section, offline. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

for (const theme of ["light", "dark"] as const) {
  test.describe(theme, () => {
    test.use({ viewport: { width: 360, height: 760 }, deviceScaleFactor: shots ? 2 : 1 });
    const shot = async (page: Page, name: string) => {
      if (!shots) return;
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${shots}/${theme}-${name}.png` });
    };

    test("swap core for the hanging bundle and keep it after a reload (FB-064)", async ({ page, context }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      await page.evaluate(() => navigator.serviceWorker.ready);
      await completeSetup(page);
      if (theme === "dark") await page.evaluate(() => localStorage.setItem("lo-siento:theme", "arcade-dark"));
      await context.setOffline(true);

      await page.goto("/today");
      await page.getByRole("button", { name: "Start session" }).click();
      const core = page.getByRole("article", { name: "Core", exact: true });
      await core.scrollIntoViewIfNeeded();
      await core.getByRole("button", { name: "Swap core" }).click();
      const sheet = page.getByRole("dialog", { name: "Swap core" });
      await expect(sheet.getByRole("button", { name: /^Use / })).toHaveCount(3);
      await expect.poll(() => sheet.locator("img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
      await shot(page, "sheet");
      await sheet.getByRole("button", { name: "Use Hang + leg raise" }).click();
      await expect(sheet).toBeHidden();

      const raise = core.getByRole("tab", { name: "Hanging knee raise" });
      await expect(raise).toBeVisible();
      await raise.click();
      await expect(core.getByText("6-10 reps")).toBeInViewport();
      await core.evaluate((el) => el.scrollIntoView({ block: "start" }));
      await shot(page, "core");
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

      await page.reload();
      await expect(core.getByRole("tab", { name: "Hanging knee raise" })).toBeVisible();
      await core.getByRole("button", { name: "Done, next" }).click();
      await expect(core.getByRole("button", { name: "Swap core" })).toHaveCount(0);
    });
  });
}
