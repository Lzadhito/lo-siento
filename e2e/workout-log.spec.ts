import { test, expect, type Page } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

// FB-108: open a finished workout from the calendar, fix it, remove it. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;
test.use({ deviceScaleFactor: shots ? 2 : 1 });

type Workout = { day: string; sets: [exercise: string, kg: number | null, reps: number[]][] };
const workouts: Workout[] = [
  { day: "2026-12-07", sets: [["leg_press", 40, [12, 12, 10]], ["glute_bridge", null, [12, 12]]] },
  { day: "2026-12-10", sets: [["leg_press", 400, [10, 10]], ["chest_press", 15, [10, 10, 9]]] },
  { day: "2026-12-11", sets: [["chest_press", 15, [10, 10]]] },
  { day: "2026-12-11", sets: [["lat_pulldown", 25, [10, 10]]] },
];

/** Finished workouts, straight into the phone's store. */
const seed = (page: Page, workouts: Workout[]) =>
  page.evaluate(async (workouts) => {
    const name = (await indexedDB.databases()).map((d) => d.name!).find((n) => !n.includes("workbox"))!;
    const db = await new Promise<IDBDatabase>((ok, no) => {
      const r = indexedDB.open(name);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
    const tx = db.transaction(["profiles", "workout_sessions", "set_logs"], "readwrite");
    const profile = await new Promise<Record<string, unknown>>((ok) => {
      const r = tx.objectStore("profiles").getAll();
      r.onsuccess = () => ok(r.result[0]);
    });
    for (const w of workouts) {
      const at = { created_at: `${w.day}T03:00:00.000Z`, updated_at: `${w.day}T04:00:00.000Z`, deleted_at: null, profile_id: profile["id"] };
      const id = crypto.randomUUID();
      // All B, so A (with the glute bridge) is next.
      tx.objectStore("workout_sessions").put({ ...at, id, template: "B", variant: "full", started_at: at.created_at, finished_at: at.updated_at, soreness: 1, back_note: null });
      const count: Record<string, number> = {};
      for (const [exercise_id, weight_kg, reps] of w.sets)
        for (const r of reps) {
          count[exercise_id] = (count[exercise_id] ?? 0) + 1;
          tx.objectStore("set_logs").put({ ...at, id: crypto.randomUUID(), session_id: id, exercise_id, pattern: null, set_no: count[exercise_id], weight_kg, reps: r, reps_in_reserve: null });
        }
    }
    await new Promise((ok) => (tx.oncomplete = ok));
    db.close();
  }, workouts);

for (const dark of [false, true]) {
  test(`a finished workout opens from the calendar and can be fixed or removed (${dark ? "dark" : "light"})`, async ({ page, context }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.clock.setFixedTime(new Date("2026-12-14T05:00:00Z"));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await completeSetup(page);
    if (dark) {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
    }
    await seed(page, workouts);
    const shot = async (name: string) => {
      if (!shots) return;
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${shots}/${dark ? "dark" : "light"}-${name}.png` });
    };
    await page.goto("/");
    await celebrate(page, "First workout");
    await context.setOffline(true);
    const calendar = page.getByLabel("Calendar");

    // Two workouts on a day: a list.
    await calendar.getByRole("button", { name: /11 December/ }).click();
    const list = calendar.getByRole("list", { name: "Workouts" });
    await expect(list.getByRole("link")).toHaveCount(2);
    await list.scrollIntoViewIfNeeded();
    await shot("list");

    // One workout: straight to it.
    await calendar.getByRole("button", { name: /10 December/ }).click();
    await expect(page.getByRole("heading", { name: "Session B" })).toBeVisible();
    await shot("detail");
    await page.getByRole("button", { name: /set 1: 400 kg/ }).first().click();
    const editor = page.getByRole("group", { name: "Edit set 1" });
    await editor.getByRole("textbox").fill("40");
    await shot("edit");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await editor.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("button", { name: /set 1: 40 kg/ })).toBeVisible();
    await page.getByRole("button", { name: "Add a set of Machine chest press" }).click();
    await expect(page.getByRole("button", { name: /Machine chest press set 4/ })).toBeVisible();
    await page.getByRole("button", { name: /Machine chest press set 4/ }).click();
    await page.getByRole("button", { name: "Remove set" }).click();
    await expect(page.getByRole("button", { name: /Machine chest press set 4/ })).toHaveCount(0);

    // FB-109: the finish screen again, and delete from there after a warning.
    await page.getByRole("link", { name: "See the celebration" }).click();
    const recap = page.getByRole("dialog", { name: "Workout celebration" });
    await expect(recap).toContainText("days this week");
    await shot("recap");
    await recap.getByRole("button", { name: "Delete workout" }).click();
    await shot("delete");
    await page.getByRole("button", { name: "Keep it" }).click();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    await recap.getByRole("button", { name: "Delete workout" }).click();
    await page.getByRole("button", { name: "Yes, delete it" }).click();
    await expect(page.getByRole("heading", { name: "Side Quest" })).toBeVisible();
    await calendar.getByRole("button", { name: /10 December/ }).click();
    await expect(calendar.getByTestId("calendar-note")).toHaveText("");
  });
}
