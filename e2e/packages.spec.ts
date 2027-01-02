import { test, expect } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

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
    await sheet.getByRole("button", { name: "Functional, Quick, 2-3 days a week" }).click();
    await expect(sheet).toBeHidden();
    await expect(title).toHaveText("Functional");
    await expect(page.getByTestId("package-place")).toHaveText("1 of 3");
    await page.getByTestId("session-card").evaluate((e) => e.scrollIntoView());
    await shot("package-1");

    await page.getByRole("button", { name: "Start session" }).click();
    await expect(page.getByRole("heading", { name: "Functional 1", exact: true })).toBeVisible();
    // Finished straight in the phone's store, so the test stays on what comes next.
    await page.evaluate(async () => {
      const name = (await indexedDB.databases()).map((d) => d.name!).find((n) => !n.includes("workbox"))!;
      const db = await new Promise<IDBDatabase>((ok) => {
        const r = indexedDB.open(name);
        r.onsuccess = () => ok(r.result);
      });
      const tx = db.transaction(["workout_sessions", "set_logs"], "readwrite");
      const store = tx.objectStore("workout_sessions");
      const rows = await new Promise<Record<string, unknown>[]>((ok) => {
        const r = store.getAll();
        r.onsuccess = () => ok(r.result);
      });
      const now = new Date().toISOString();
      store.put({ ...rows[0], finished_at: now });
      // A day counts once it has a set (FB-090).
      tx.objectStore("set_logs").put({ id: "e2e-set", profile_id: rows[0]!.profile_id, session_id: rows[0]!.id, exercise_id: "goblet_squat", pattern: "squat", set_no: 1, reps: 10, weight_kg: 10, reps_in_reserve: 2, created_at: now, updated_at: now, deleted_at: null });
      await new Promise((ok) => (tx.oncomplete = ok));
      db.close();
    });
    await page.goto("/today");
    await expect(page.getByTestId("package-place")).toHaveText("2 of 3");
    await celebrate(page, "First workout");
    await expect(page.getByTestId("session-carousel").getByRole("group").first()).toHaveAttribute("aria-label", /Dumbbell step-up$/);
    await page.getByTestId("session-card").evaluate((e) => e.scrollIntoView());
    await shot("package-2");

    await page.getByRole("button", { name: "Packages", exact: true }).click();
    await sheet.getByRole("button", { name: "Full body, Quick, 2 days a week" }).click();
    await expect(title).toHaveText("Recommended");
  });
}

test("pick the functional split offline, finish Push, see Climb suggested", async ({ page, context }) => {
  const shot = async (name: string) => {
    if (!shots) return;
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${shots}/${name}.png` });
  };
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/today");
  await page.getByRole("button", { name: "Packages", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Pick a package" });
  await sheet.getByRole("button", { name: "Based on ACSM guidelines" }).click();
  await expect(page.getByRole("link", { name: "Read the paper" })).toBeVisible();
  await shot("split-source");
  await page.getByRole("button", { name: "Got it" }).click();
  await shot("split-sheet");
  await sheet.getByRole("button", { name: "Functional, Split, 4 days a week" }).click();
  await expect(page.getByTestId("brief-title")).toHaveText("Functional split");
  await expect(page.getByTestId("package-place")).toHaveText("Push");
  await page.getByTestId("session-card").evaluate((e) => e.scrollIntoView());
  await shot("split-push");

  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByRole("heading", { name: "Functional split: Push", exact: true })).toBeVisible();
  // One set and the finish, written straight into the phone's store.
  await page.evaluate(async () => {
    const name = (await indexedDB.databases()).map((d) => d.name!).find((n) => !n.includes("workbox"))!;
    const db = await new Promise<IDBDatabase>((ok) => {
      const r = indexedDB.open(name);
      r.onsuccess = () => ok(r.result);
    });
    const tx = db.transaction(["workout_sessions", "set_logs"], "readwrite");
    const store = tx.objectStore("workout_sessions");
    const rows = await new Promise<Record<string, unknown>[]>((ok) => {
      const r = store.getAll();
      r.onsuccess = () => ok(r.result);
    });
    const now = new Date().toISOString();
    store.put({ ...rows[0], finished_at: now });
    tx.objectStore("set_logs").put({ id: "e2e-set", profile_id: rows[0]!.profile_id, session_id: rows[0]!.id, exercise_id: "db_floor_press", pattern: "horizontal_push", set_no: 1, reps: 10, weight_kg: 10, reps_in_reserve: 2, created_at: now, updated_at: now, deleted_at: null });
    await new Promise((ok) => (tx.oncomplete = ok));
    db.close();
  });
  await page.goto("/today");
  await expect(page.getByTestId("package-place")).toHaveText("Climb");
});
