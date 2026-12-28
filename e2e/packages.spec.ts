import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-063: follow a ready-made package, offline. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

for (const dark of [false, true]) {
  test(`pick a package offline and follow it (${dark ? "dark" : "light"})`, async ({ page, context }) => {
    const shot = async (name: string) => {
      if (!shots) return;
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${shots}/${dark ? "dark" : "light"}-${name}.png` });
    };
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await completeSetup(page);
    if (dark) {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
    }
    await context.setOffline(true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/today");
    const title = page.getByTestId("brief-title");
    await expect(title).toHaveText("Recommended");

    await page.getByRole("button", { name: "Packages", exact: true }).click();
    const sheet = page.getByRole("dialog", { name: "Pick a package" });
    await expect.poll(() => sheet.locator("img").last().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    // Every name fits its card on a narrow phone (FB-072).
    expect(await sheet.locator("button.card").evaluateAll((all) => all.filter((c) => c.scrollWidth > c.clientWidth).map((c) => c.textContent))).toEqual([]);
    await shot("package-sheet");
    await sheet.getByRole("button", { name: "Functional strength" }).click();
    await expect(sheet).toBeHidden();
    await expect(title).toHaveText("Functional strength");
    await expect(page.getByTestId("package-place")).toHaveText("1 of 3");
    await page.getByTestId("session-card").evaluate((e) => e.scrollIntoView());
    await shot("package-1");

    await page.getByRole("button", { name: "Start session" }).click();
    await expect(page.getByRole("heading", { name: "Functional strength 1", exact: true })).toBeVisible();
    // Finished straight in the phone's store, so the test stays on what comes next.
    await page.evaluate(async () => {
      const name = (await indexedDB.databases()).map((d) => d.name!).find((n) => !n.includes("workbox"))!;
      const db = await new Promise<IDBDatabase>((ok) => {
        const r = indexedDB.open(name);
        r.onsuccess = () => ok(r.result);
      });
      const store = db.transaction("workout_sessions", "readwrite").objectStore("workout_sessions");
      const rows = await new Promise<Record<string, unknown>[]>((ok) => {
        const r = store.getAll();
        r.onsuccess = () => ok(r.result);
      });
      await new Promise((ok) => (store.put({ ...rows[0], finished_at: new Date().toISOString() }).onsuccess = ok));
      db.close();
    });
    await page.goto("/today");
    await expect(page.getByTestId("package-place")).toHaveText("2 of 3");
    await expect(page.getByTestId("session-carousel").getByRole("group").first()).toHaveAttribute("aria-label", /Dumbbell step-up$/);
    await page.getByTestId("session-card").evaluate((e) => e.scrollIntoView());
    await shot("package-2");

    await page.getByRole("button", { name: "Packages", exact: true }).click();
    await sheet.getByRole("button", { name: "Full body" }).click();
    await expect(title).toHaveText("Recommended");
  });
}
