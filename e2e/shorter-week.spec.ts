import { test, expect, type Page } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

// FB-039: 4 a week, last workout Tuesday, today Saturday. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

/** Writes finished full-body sessions straight into the phone's store. */
const seed = (page: Page, days: string[]) =>
  page.evaluate(async (days) => {
    const name = (await indexedDB.databases()).map((d) => d.name!).find((n) => !n.includes("workbox"))!;
    const db = await new Promise<IDBDatabase>((ok, no) => {
      const r = indexedDB.open(name);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
    const tx = db.transaction(["profiles", "workout_sessions", "set_logs"], "readwrite");
    const profiles = tx.objectStore("profiles");
    const profile = await new Promise<Record<string, unknown>>((ok) => {
      const r = profiles.getAll();
      r.onsuccess = () => ok(r.result[0]);
    });
    profiles.put({ ...profile, sessions_per_week: 4 });
    for (const day of days) {
      const at = { created_at: `${day}T03:00:00.000Z`, updated_at: `${day}T04:00:00.000Z`, deleted_at: null, profile_id: profile["id"] };
      const id = crypto.randomUUID();
      tx.objectStore("workout_sessions").put({ ...at, id, template: "A", variant: "full", focus: null, low_energy: false, started_at: at.created_at, finished_at: at.updated_at, soreness: 1, back_note: null });
      for (const [exercise_id, pattern] of [["leg_press", "squat"], ["chest_press", "horizontal_push"]])
        for (const set_no of [1, 2, 3]) tx.objectStore("set_logs").put({ ...at, id: crypto.randomUUID(), session_id: id, exercise_id, pattern, set_no, weight_kg: 20, reps: 10, reps_in_reserve: 2 });
    }
    await new Promise((ok) => (tx.oncomplete = ok));
    db.close();
  }, days);

for (const dark of [false, true]) {
  test(`a week with too few days left splits the workout and adds a set (${dark ? "dark" : "light"})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.clock.setFixedTime(new Date("2026-12-19T05:00:00Z"));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await completeSetup(page);
    if (dark) {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
    }
    await seed(page, ["2026-12-08", "2026-12-15"]);
    await page.goto("/today");
    await celebrate(page, "First workout"); // the seeded history unlocks it
    await expect(page.getByTestId("session-picker").getByRole("radio", { name: "Recommended" })).toBeChecked();
    await expect(page.getByTestId("brief-title")).toHaveText("Upper body");
    const note = page.getByTestId("catch-up-note");
    await expect(note).toHaveText("2 days left this week: Upper body today, Legs & glutes next. One extra set on the main lifts.");
    if (shots) {
      await page.getByTestId("session-card").scrollIntoViewIfNeeded();
      await page.evaluate(() => document.querySelector("[data-testid=session-card]")!.scrollIntoView());
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${shots}/${dark ? "dark" : "light"}.png` });
    }

    // The person's own pick wins and says nothing about the week.
    await page.getByTestId("session-picker").getByRole("radio", { name: "Chest" }).check();
    await expect(note).toBeHidden();
    await page.getByTestId("session-picker").getByRole("radio", { name: "Recommended" }).check();

    await page.getByRole("button", { name: "Start session" }).click();
    await expect(page.getByRole("heading", { name: "Upper body", exact: true })).toBeVisible();
    await expect(page.getByRole("article", { name: "Machine chest press", exact: true }).getByLabel("Set 4 weight in kg")).toBeAttached();
  });
}
