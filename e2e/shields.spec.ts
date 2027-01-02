import { test, expect, type Page } from "@playwright/test";
import { celebrate, completeSetup, pickPackage } from "./helpers";

// FB-090: three Functional days finish a shield, offline, and it is on the shelf. SHOTS=dir saves screenshots.
const shots = process.env.SHOTS;
test.use({ viewport: { width: 390, height: 780 } });

/** Moves the workouts on this phone two days back, so the next one is a new day. */
const age = (page: Page) =>
  page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open("lo-siento");
      open.onsuccess = () => resolve(open.result);
    });
    const store = db.transaction("workout_sessions", "readwrite").objectStore("workout_sessions");
    await new Promise<void>((resolve) => {
      store.getAll().onsuccess = (e) => {
        const back = (t: string) => new Date(Date.parse(t) - 2 * 86_400_000).toISOString();
        for (const s of (e.target as IDBRequest).result) store.put({ ...s, started_at: back(s.started_at), finished_at: back(s.finished_at) });
        store.transaction.oncomplete = () => resolve();
      };
    });
    db.close();
  });

for (const look of ["light", "dark"]) {
  test(`finish a three-day shield offline (${look})`, async ({ page, context }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const shot = async (name: string) => {
      if (!shots) return;
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${shots}/shield-${look}-${name}.png` });
    };
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await completeSetup(page);
    if (look === "dark") {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
    }
    await context.setOffline(true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/today");
    await pickPackage(page, "Functional");

    const moment = page.getByRole("dialog", { name: "Reward moment" });
    for (let day = 1; day <= 3; day++) {
      await page.goto("/today");
      await expect(page.getByTestId("muscle-picker")).toBeVisible();
      if (shots) await page.getByTestId("muscle-picker").screenshot({ path: `${shots}/shield-${look}-picker-${day}.png` });
      await expect(page.getByRole("button", { name: "Start session" })).toBeInViewport();
      await page.getByRole("button", { name: "Start session" }).click();
      await page.getByRole("button", { name: "Log set 1" }).first().click();
      await page.getByRole("button", { name: "Finish session" }).click();
      if (day === 3) {
        await expect(moment.locator("[data-stage]")).toContainText("Shield 1 is yours!", { timeout: 10_000 });
        await shot("finished");
      } else {
        await expect(moment).toContainText(`${day} of 3`, { timeout: 10_000 });
        await shot(`row-${day}`);
      }
      await celebrate(page, day === 3 ? "Shield 1" : `${day} of 3`);
      await age(page);
    }
    await page.goto("/achievements");
    await expect(page.getByTestId("shield-detail")).toContainText("Shield 1");
    await page.getByTestId("shield-detail").scrollIntoViewIfNeeded();
    await shot("shelf");
    expect(errors).toEqual([]);
  });
}
