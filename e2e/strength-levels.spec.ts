import { test, expect, type Page } from "@playwright/test";
import { celebrate, completeSetup, startLink } from "./helpers";

// FB-075: strength levels in the workout, on the finish screen and on Profile, offline. SHOTS=dir saves screenshots.
const shots = process.env.SHOTS;
test.use({ viewport: { width: 360, height: 780 }, deviceScaleFactor: shots ? 2 : 1 });

type Workout = { day: string; sets: [exercise: string, kg: number | null, reps: number[]][] };
const workouts: Workout[] = [
  { day: "2026-12-07", sets: [["leg_press", 40, [10, 10, 10]], ["chest_press", 20, [10, 10, 10]], ["lat_pulldown", 30, [10, 10, 10]], ["hip_thrust", 12.5, [10, 10]]] },
  { day: "2026-12-11", sets: [["leg_press", 40, [12, 12, 12]], ["chest_press", 20, [12, 12, 11]], ["shoulder_press", 10, [11, 10, 10]], ["db_curl", 5, [10, 10, 10]]] },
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
  test(`strength levels (${dark ? "dark" : "light"})`, async ({ page, context }) => {
    await page.clock.install({ time: new Date("2026-12-14T05:00:00Z") });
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
    const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await context.setOffline(true);
    await page.goto("/");
    await celebrate(page, "First workout");

    await page.goto("/profile");
    const card = page.getByLabel("Strength levels", { exact: true });
    await expect(card.getByRole("button")).toHaveCount(6);
    await expect(card.getByRole("button", { name: /^Chest, strength level 8/ })).toContainText("Next: 22.5");
    await card.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await shot("profile");
    await fits();

    await page.goto("/");
    await page.getByRole("link", { name: startLink }).click();
    await page.getByRole("button", { name: "Start session" }).click();
    // The mix gives the chest another move today: its card shows the chest level and the move that holds it.
    const floor = page.getByRole("article", { name: "Dumbbell floor press" });
    await expect(floor.getByRole("button", { name: /^Chest, strength level 8/ })).toContainText("Machine chest press");
    await floor.getByRole("button", { name: /Swap/ }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Use Machine chest press" }).click();
    const press = page.getByRole("article", { name: "Machine chest press" });
    const row = press.getByRole("button", { name: /strength level/ });
    await expect(row).toContainText("Chest level 8");
    await expect(row).toContainText("Next: 22.5");

    for (const n of [1, 2]) {
      if (n === 1) {
        await press.getByLabel("Set 1 weight in kg").fill("22.5");
        await press.getByLabel("Set 1 weight in kg").blur();
      }
      await press.getByRole("button", { name: `Log set ${n}` }).click();
      await expect(press.getByRole("button", { name: `Set ${n} logged` })).toBeVisible();
    }
    await expect(row).toContainText("Chest level 9");
    await expect(row).toContainText("New");
    await row.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await shot("workout");
    await fits();

    // The road opens under the rest bar: the rest goes on, and can be skipped from there.
    await row.click();
    const road = page.getByRole("dialog", { name: "Machine chest press, the road ahead" });
    await expect(road.getByRole("listitem").filter({ hasText: "You are here" })).toContainText("22.5");
    await expect(road.getByRole("listitem")).toHaveCount(6);
    const rest = page.getByRole("timer", { name: "Rest" });
    await expect(rest).toBeVisible();
    await shot("road");
    await rest.getByRole("button", { name: "Skip rest" }).click();
    await expect(rest).toBeHidden();
    await expect(road).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(road).toBeHidden();
    await expect(press.getByRole("button", { name: "Log set 3" })).toBeVisible();

    await page.getByRole("button", { name: "Finish session" }).click();
    await expect(page.getByLabel("New strength levels")).toContainText("Chest level 9");
    await expect(page.getByLabel("New strength levels").getByRole("button")).toHaveCount(1);
    const nice = page.getByRole("button", { name: "Tune next workout" });
    await nice.click();
    await expect(nice).toBeHidden();
    await page.getByLabel("New strength levels").evaluate((e) => e.scrollIntoView({ block: "center" }));
    await shot("finish");
    await fits();
  });
}
