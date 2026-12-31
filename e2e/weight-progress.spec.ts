import { test, expect, type Page } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

// FB-050: every exercise records its weight, and the charts show it. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;
test.use({ deviceScaleFactor: shots ? 2 : 1 });

type Workout = { day: string; sets: [exercise: string, kg: number | null, reps: number[]][] };
const workouts: Workout[] = [
  { day: "2026-11-02", sets: [["leg_press", 30, [12, 12, 10]], ["chest_press", 15, [10, 10, 9]], ["glute_bridge", null, [12, 12, 12]]] },
  { day: "2026-11-05", sets: [["leg_press", 32.5, [12, 11, 10]], ["lat_pulldown", 20, [10, 10, 10]], ["farmer_carry", 8, [30, 30]]] },
  { day: "2026-11-09", sets: [["leg_press", 32.5, [12, 12, 12]], ["chest_press", 15, [12, 12, 11]], ["glute_bridge", null, [15, 15, 15]]] },
  { day: "2026-11-16", sets: [["leg_press", 35, [12, 12, 11]], ["chest_press", 17.5, [10, 9, 9]], ["farmer_carry", 10, [30, 30]]] },
  { day: "2026-11-30", sets: [["leg_press", 32.5, [12, 12, 12]], ["chest_press", 17.5, [12, 12, 12]], ["lat_pulldown", 22.5, [11, 10, 10]]] },
  { day: "2026-12-04", sets: [["leg_press", 37.5, [12, 12, 10]], ["chest_press", 20, [9, 9, 8]]] },
  { day: "2026-12-11", sets: [["leg_press", 40, [10, 10]], ["leg_press", 37.5, [12]], ["lat_pulldown", 25, [10, 10, 9]]] },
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
  test(`weight chart per exercise (${dark ? "dark" : "light"})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.clock.setFixedTime(new Date("2026-12-14T05:00:00Z"));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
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
    await expect(page.getByLabel("This week", { exact: true })).toContainText("this week");
    await expect(page.getByLabel("Lifting progress", { exact: true })).toHaveCount(0);
    await page.getByLabel("This week", { exact: true }).evaluate((e) => e.scrollIntoView({ block: "center" }));
    await shot("home");
    await page.goto("/profile");
    await expect(page.getByText("7 workouts so far")).toBeVisible();
    await shot("profile");

    const card = page.getByLabel("Lifting progress", { exact: true });
    await expect(card.getByLabel("Exercise")).toHaveValue("leg_press");
    await card.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await shot("lifting");
    await card.getByLabel("Exercise").selectOption("chest_press");
    await expect(card.getByTestId("picked-day")).toHaveText("4 Dec · 20 kg × 9, 9, 8");

    await card.getByRole("link", { name: "See all exercises" }).click();
    await expect(page.getByRole("link", { name: /Glute bridge/ })).toContainText("15 reps");
    await shot("all");
    await page.getByRole("link", { name: /Leg press/ }).click();
    const picked = page.getByTestId("picked-day");
    await expect(picked).toHaveText("11 Dec · 40 kg × 10, 10 · 37.5 kg × 12");
    await shot("leg-press");
    // Tapping the left edge picks the first day.
    const chart = page.getByRole("img", { name: /^Leg press, kg/ });
    const box = (await chart.boundingBox())!;
    await page.mouse.click(box.x + 30, box.y + 40);
    await expect(picked).toHaveText("2 Nov · 30 kg × 12, 12, 10");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole("link", { name: "All exercises" }).click();
    await expect(page.getByRole("link", { name: /Farmer carry/ })).toBeVisible();
  });
}

test("a move done without weight takes one, and it is there next to the reps", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await completeSetup(page);
  await page.goto("/today");
  await page.getByRole("button", { name: "Start session" }).click();
  const calf = page.getByRole("article", { name: "Standing calf raise", exact: true });
  const kg = calf.getByLabel("Set 1 weight in kg");
  await expect(kg).toHaveValue("");
  await kg.fill("10");
  await calf.getByRole("button", { name: "Log set 1" }).click();
  await expect(calf.getByRole("button", { name: /Set 1 logged: 10 kg/ })).toBeVisible();
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(page.getByRole("heading", { name: "Nice work" })).toBeVisible();
  await page.goto("/lifts?exercise=standing_calf_raise");
  await expect(page.getByTestId("picked-day")).toContainText("10 kg × 10");
});

for (const dark of [false, true]) {
  test(`body weight goes in with the workout and shows on Profile (${dark ? "dark" : "light"})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.clock.setFixedTime(new Date("2026-12-14T05:00:00Z"));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await completeSetup(page);
    if (dark) {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
    }
    await page.evaluate(async () => {
      const name = (await indexedDB.databases()).map((d) => d.name!).find((n) => !n.includes("workbox"))!;
      const db = await new Promise<IDBDatabase>((ok) => {
        const r = indexedDB.open(name);
        r.onsuccess = () => ok(r.result);
      });
      const tx = db.transaction(["profiles", "body_metrics"], "readwrite");
      const profile = await new Promise<Record<string, unknown>>((ok) => {
        const r = tx.objectStore("profiles").getAll();
        r.onsuccess = () => ok(r.result[0]);
      });
      for (const [date, weight_kg] of [["2026-11-09", 77.2], ["2026-11-12", 77.6], ["2026-11-18", 76.9], ["2026-11-25", 76.4], ["2026-12-02", 76.6], ["2026-12-08", 75.9], ["2026-12-11", 76.1]])
        tx.objectStore("body_metrics").put({ id: crypto.randomUUID(), profile_id: profile["id"], date, weight_kg, waist_cm: null, created_at: `${date}T03:00:00.000Z`, updated_at: `${date}T03:00:00.000Z`, deleted_at: null });
      await new Promise((ok) => (tx.oncomplete = ok));
      db.close();
    });
    const shot = async (name: string) => {
      if (!shots) return;
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${shots}/${dark ? "dark" : "light"}-${name}.png` });
    };
    const center = (l: ReturnType<Page["locator"]>) => l.evaluate((e) => e.scrollIntoView({ block: "center" }));

    await page.goto("/today");
    const field = page.getByLabel("Body weight in kg");
    await expect(field).toHaveAttribute("placeholder", "76.1");
    await field.fill("75,6");
    await field.blur();
    await expect(field).toHaveValue("75.6");
    await center(page.getByLabel("Body weight today"));
    await shot("body-today");
    await page.getByRole("button", { name: "Start session" }).click();
    await expect(page.getByRole("heading", { name: /^Warm-up/ })).toBeVisible();

    await page.goto("/profile");
    const card = page.getByLabel("Body weight", { exact: true });
    await expect(card.getByTestId("picked-day")).toHaveText("14 Dec · 75.6 kg · week average 75.6 kg");
    await center(card);
    await shot("body-profile");
    await page.goto("/weight");
    await expect(page.getByTestId("picked-day")).toContainText("75.6 kg");
    await shot("body-page");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("a progress picture goes to the phone's share menu, and can be saved (FB-053)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.clock.setFixedTime(new Date("2026-12-14T05:00:00Z"));
  // A phone with a share menu: remember what it was given.
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = async (data) => {
      const tapped = navigator.userActivation.isActive;
      const file = data!.files![0]!;
      const bitmap = await createImageBitmap(file);
      Object.assign(window, { shared: { name: file.name, type: file.type, size: [bitmap.width, bitmap.height], tapped } });
    };
  });
  await page.goto("/");
  await completeSetup(page);
  await seed(page, workouts);
  await page.goto("/profile");
  await celebrate(page, "First workout");
  await page.getByRole("button", { name: "Share my progress" }).click();
  const sheet = page.getByRole("dialog", { name: "Share my progress" });
  // FB-067: consistency and a summary, for all time first.
  const picture = sheet.getByRole("img");
  await expect(picture).toHaveAccessibleName(/^Your picture: Since 2 Nov 2026, 7 workouts, 7 h moving, [\d,]+ kg lifted$/);
  await expect(sheet.getByRole("button", { name: "Share picture" })).toBeInViewport({ ratio: 1 });
  if (shots) await page.screenshot({ path: `${shots}/light-share.png` });
  await sheet.getByRole("button", { name: "Share picture" }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { shared?: object }).shared)).toEqual({ name: "side-quest-progress.png", type: "image/png", size: [1080, 1920], tapped: true });
  const save = async (as: string) => {
    const download = page.waitForEvent("download");
    await sheet.getByRole("button", { name: "Save picture" }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("side-quest-progress.png");
    if (shots) await file.saveAs(`${shots}/picture-${as}.png`);
  };
  await save("all");
  await sheet.getByRole("button", { name: "This month" }).click();
  await expect(picture).toHaveAccessibleName(/: 1 Dec 2026 to 14 Dec 2026, 2 workouts/);
  await save("month");
  await sheet.getByRole("button", { name: "Pick dates" }).click();
  await sheet.getByLabel("From").fill("2026-11-02");
  await sheet.getByLabel("To", { exact: true }).fill("2026-11-09");
  await expect(picture).toHaveAccessibleName(/: 2 Nov 2026 to 9 Nov 2026, 3 workouts/);
  await expect(sheet.getByRole("button", { name: "Share picture" })).toBeInViewport({ ratio: 1 });
  if (shots) await page.screenshot({ path: `${shots}/light-share-dates.png` });
  await save("dates");
  await sheet.getByLabel("From").fill("2026-10-01");
  await sheet.getByLabel("To", { exact: true }).fill("2026-10-02");
  await expect(sheet.getByText("No workouts in these dates.")).toBeVisible();
  await expect(picture).toBeHidden();
  await expect(sheet.getByRole("button", { name: "Save picture" })).toBeDisabled();
});
