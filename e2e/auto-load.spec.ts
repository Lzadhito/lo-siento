import { test, expect, type Page } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

// FB-045: the goal, the weight going up by itself, and the change from set to set. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;
test.use({ deviceScaleFactor: shots ? 2 : 1 });

/** Finished full-body sessions, straight into the phone's store: leg press at 12s without an answer, chest press building reps. */
const seed = (page: Page, days: string[]) =>
  page.evaluate(async (days) => {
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
    for (const [n, day] of days.entries()) {
      const at = { created_at: `${day}T03:00:00.000Z`, updated_at: `${day}T04:00:00.000Z`, deleted_at: null, profile_id: profile["id"] };
      const id = crypto.randomUUID();
      // The last one is a B, so A is next.
      tx.objectStore("workout_sessions").put({ ...at, id, template: n === days.length - 1 ? "B" : "A", variant: "full", focus: null, low_energy: false, started_at: at.created_at, finished_at: at.updated_at, soreness: 1, back_note: null });
      for (const [exercise_id, pattern, kg, reps] of [["leg_press", "squat", 40, 11 + Math.min(n, 1)], ["chest_press", "horizontal_push", 20, 10]] as const)
        for (const set_no of [1, 2, 3]) tx.objectStore("set_logs").put({ ...at, id: crypto.randomUUID(), session_id: id, exercise_id, pattern, set_no, weight_kg: kg, reps, reps_in_reserve: null });
    }
    // FB-073: the other leg and chest moves of A had their turn since, so the leg press and chest press are next again.
    const later = { created_at: `${days.at(-1)}T05:00:00.000Z`, updated_at: `${days.at(-1)}T06:00:00.000Z`, deleted_at: null, profile_id: profile["id"] };
    const id = crypto.randomUUID();
    tx.objectStore("workout_sessions").put({ ...later, id, template: "B", variant: "full", focus: "chest", low_energy: false, started_at: later.created_at, finished_at: later.updated_at, soreness: 1, back_note: null });
    for (const [exercise_id, pattern] of [["split_squat", "squat"], ["db_floor_press", "horizontal_push"], ["cable_chest_press", "horizontal_push"]])
      tx.objectStore("set_logs").put({ ...later, id: crypto.randomUUID(), session_id: id, exercise_id, pattern, set_no: 1, weight_kg: 8, reps: 10, reps_in_reserve: null });
    await new Promise((ok) => (tx.oncomplete = ok));
    db.close();
  }, days);

for (const dark of [false, true]) {
  test(`goal, set to set and the next weight (${dark ? "dark" : "light"})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.clock.setFixedTime(new Date("2026-12-14T05:00:00Z")); // a Monday
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await completeSetup(page);
    if (dark) {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
    }
    await seed(page, ["2026-12-09", "2026-12-11"]);
    await page.goto("/today");
    await celebrate(page, "First workout");
    await page.getByRole("button", { name: "Start session" }).click();
    const shot = async (name: string, at: ReturnType<Page["locator"]>) => {
      if (!shots) return;
      await at.evaluate((e) => e.scrollIntoView({ block: "center" }));
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${shots}/${dark ? "dark" : "light"}-${name}.png` });
    };

    // Building reps: one more on two sets, while the row still starts at 10.
    const chest = page.getByRole("article", { name: "Machine chest press", exact: true });
    await expect(chest.getByText("goal 11, 11, 10 reps")).toBeVisible();
    await expect(chest.getByLabel("Set 1 weight in kg")).toHaveValue("20");
    await shot("goal", chest.getByRole("list", { name: "Sets" }));

    // Leg press: 12s last time without an answer, so 12s again move it up.
    const legs = page.getByRole("article", { name: "Leg press", exact: true });
    await expect(legs.getByTestId("last-time")).toHaveText("Last time: 40 kg, 12, 12, 12 reps");
    for (const n of [1, 2, 3]) await legs.getByRole("button", { name: `Log set ${n}` }).click();

    // Too heavy: the next set is lighter, and the rest bar names its weight.
    for (let i = 0; i < 4; i++) await chest.getByRole("button", { name: "Fewer reps" }).click();
    await chest.getByRole("button", { name: "Log set 1" }).click();
    await expect(chest.getByLabel("Set 2 weight in kg")).toHaveValue("17.5");
    await expect(page.getByRole("timer", { name: "Rest" })).toContainText("Next: set 2 at 17.5 kg");
    await page.getByRole("button", { name: "Skip rest" }).click();
    await shot("set-to-set", chest.getByRole("list", { name: "Sets" }));

    await page.getByRole("button", { name: "Finish session" }).click();
    const up = page.getByRole("listitem").filter({ hasText: "Leg press: 40 kg to 42.5 kg" });
    await expect(up).toHaveText("Leg press: 40 kg to 42.5 kg");
    await shot("next-time", up);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
