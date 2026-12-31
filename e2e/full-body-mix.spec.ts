import { test, expect, type Page } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

// FB-073: full body changes from session to session, offline. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

/** Writes finished full-body sessions with one set per exercise straight into the phone's store. */
const seed = (page: Page, sessions: { day: string; template: "A" | "B"; exercises: [string, string][] }[]) =>
  page.evaluate(async (sessions) => {
    const name = (await indexedDB.databases()).map((d) => d.name!).find((n) => !n.includes("workbox"))!;
    const db = await new Promise<IDBDatabase>((ok, no) => {
      const r = indexedDB.open(name);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
    const tx = db.transaction(["profiles", "workout_sessions", "set_logs"], "readwrite");
    const profile_id = await new Promise<string>((ok) => {
      const r = tx.objectStore("profiles").getAll();
      r.onsuccess = () => ok(r.result[0].id);
    });
    for (const { day, template, exercises } of sessions) {
      const at = { created_at: `${day}T03:00:00.000Z`, updated_at: `${day}T04:00:00.000Z`, deleted_at: null, profile_id };
      const id = crypto.randomUUID();
      tx.objectStore("workout_sessions").put({ ...at, id, template, variant: "full", focus: null, low_energy: false, started_at: at.created_at, finished_at: at.updated_at, soreness: 1, back_note: null });
      for (const [exercise_id, pattern] of exercises)
        tx.objectStore("set_logs").put({ ...at, id: crypto.randomUUID(), session_id: id, exercise_id, pattern, set_no: 1, weight_kg: 10, reps: 10, reps_in_reserve: 2 });
    }
    await new Promise((ok) => (tx.oncomplete = ok));
    db.close();
  }, sessions);

const A: [string, string][] = [["leg_press", "squat"], ["chest_press", "horizontal_push"], ["chest_supported_db_row", "horizontal_pull"], ["leg_curl", "knee_flexion"], ["shoulder_press", "vertical_push"], ["standing_calf_raise", "calf_raise"], ["db_curl", "elbow_flexion"]];
const B: [string, string][] = [["goblet_squat", "squat"], ["lat_pulldown", "vertical_pull"], ["db_floor_press", "horizontal_push"], ["glute_bridge", "hinge"], ["reverse_fly", "rear_fly"], ["standing_calf_raise", "calf_raise"], ["triceps_pushdown", "elbow_extension"]];

test("the next A has other moves for the same muscles, seven again", async ({ page, context }) => {
  await page.clock.setFixedTime(new Date("2026-12-14T05:00:00Z"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);
  const slides = page.getByTestId("session-carousel").getByRole("group");
  const names = () => slides.evaluateAll((all) => all.map((s) => s.getAttribute("aria-label")!.replace(/^.*?: /, "")));
  const shot = async (name: string) => {
    if (!shots) return;
    await page.getByTestId("session-card").evaluate((e) => e.scrollIntoView());
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${shots}/${name}.png` });
  };
  await page.goto("/today");
  await expect(slides).toHaveCount(7);
  const first = await names();
  await shot("1-first");

  await seed(page, [{ day: "2026-12-07", template: "A", exercises: A }, { day: "2026-12-09", template: "B", exercises: B }]);
  await page.goto("/today");
  await celebrate(page, "First workout"); // the seeded history unlocks it
  await expect(slides).toHaveCount(7);
  const next = await names();
  expect(next.filter((n) => first.includes(n))).toEqual([]);
  await expect(page.getByTestId("session-card")).toContainText("About 60 to 70 minutes");
  await shot("2-next");

  // Starting keeps the mix that Today showed.
  await page.getByRole("button", { name: "Start session" }).click();
  for (const name of ["Split squat", "Standing cable chest press", "Seated row machine", "Hammer curl"]) await expect(page.getByRole("article", { name })).toBeAttached();
});
