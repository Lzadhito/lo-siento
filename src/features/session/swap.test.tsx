import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { offerPermanent } from "../../domain/replacement/replacement";
import { machineRow, permanentSwaps, readTraining } from "./history";
import { buildToday } from "./plan";
import { findExercise } from "../../content";
import { candidatesFor, markMissing, offersFor, swapForGood, swapGroups, swapToday, undoPermanent } from "./swap";
import { startSession } from "./actions";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 170, weight_kg: 70,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
let profile: Profile;

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", base);
});

const today = async (sessionId?: string) =>
  buildToday({ profile, training: await readTraining(profile.id), now: new Date().toISOString(), lowEnergy: false, knee: "none", sessionId });

const ex = (id: string) => findExercise(id)!;

describe("swap logic with data", () => {
  test("candidates: program swaps first, then replacements", () => {
    expect(candidatesFor("leg_press").map((c) => c.id)).toEqual(["goblet_squat", "bodyweight_box_squat", "landmine_squat", "back_squat", "smith_squat", "db_step_up", "split_squat", "side_lunge", "leg_extension_machine", "reverse_lunge"]);
  });

  test("knee mode leaves only knee-friendly offers", async () => {
    const t = await readTraining(profile.id);
    expect(offersFor(t, "squat", ex("leg_press"), { kneeMode: true })).toEqual([]);
    expect(offersFor(t, "horizontal_push", ex("chest_press"), { kneeMode: true }).length).toBe(9);
  });

  test("a today swap replaces the slot in this session only, with its own start load", async () => {
    const s = await startSession(profile, "A", false);
    await swapToday(profile, s.id, "chest_press", "db_floor_press", "busy");
    const now = await today(s.id);
    const item = now.items.find((i) => i.slot === "chest_press")!;
    expect(item).toMatchObject({ swappedFrom: "chest_press", load: 8 });
    expect(item.exercise.name).toBe("Dumbbell floor press");
    expect((await today()).items.find((i) => i.slot === "chest_press")!.exercise.id).toBe("chest_press");
  });

  test("two misses offer a permanent swap; undo brings the machine back", async () => {
    let t = await readTraining(profile.id);
    await markMissing(t, "leg_press_machine");
    t = await readTraining(profile.id);
    expect(offerPermanent(machineRow(t, "leg_press_machine")!)).toBe(false);
    await markMissing(t, "leg_press_machine");
    t = await readTraining(profile.id);
    expect(offerPermanent(machineRow(t, "leg_press_machine")!)).toBe(true);
    expect((await today()).items[0]!.retryMachine).toBe(true);

    const s = await startSession(profile, "A", false);
    await swapForGood(t, profile, s.id, "leg_press", "goblet_squat", "leg_press_machine");
    expect((await today()).items[0]!.exercise.id).toBe("goblet_squat");
    t = await readTraining(profile.id);
    expect(machineRow(t, "leg_press_machine")!.status).toBe("absent");
    expect(offersFor(t, "squat", ex("goblet_squat"), { kneeMode: false }).map((e) => e.id)).not.toContain("leg_press");

    await undoPermanent(t, permanentSwaps(t)[0]!);
    expect((await today()).items[0]!.exercise.id).toBe("leg_press");
    expect(machineRow(await readTraining(profile.id), "leg_press_machine")!.status).toBe("unknown");
  });
});

describe("swap to another muscle group (FB-036)", () => {
  const ids = (list: { id: string }[]) => list.map((e) => e.id);
  const free = { kneeMode: false };

  test("another group offers its own exercises; the hip thrust keeps its own offer", async () => {
    const t = await readTraining(profile.id);
    expect(ids(offersFor(t, "horizontal_push", ex("leg_press"), free)).sort()).toEqual(["barbell_bench_press", "cable_chest_press", "chest_fly_machine", "chest_press", "db_floor_press", "incline_db_press", "incline_pushup", "pushup", "smith_bench_press", "smith_incline_press"]);
    expect(ids(offersFor(t, "hinge", ex("leg_press"), free))).not.toContain("hip_thrust");
  });

  test("the original comes back as an option after a swap, and what is already in the session doesn't", async () => {
    const t = await readTraining(profile.id);
    expect(ids(offersFor(t, "squat", ex("goblet_squat"), free))).toContain("leg_press");
    expect(ids(offersFor(t, "vertical_pull", ex("leg_press"), { ...free, taken: ["lat_pulldown"] }))).not.toContain("lat_pulldown");
  });

  test("resting legs: no leg group, not even the knee-friendly curls", async () => {
    const t = await readTraining(profile.id);
    const o = { kneeMode: true, restLegs: true };
    expect(offersFor(t, "knee_flexion", ex("chest_press"), o)).toEqual([]);
    const groups = swapGroups(t, ex("chest_press"), o).map((g) => g.pattern);
    expect(groups).toContain("horizontal_push");
    expect(groups).not.toContain("squat");
    expect(groups).not.toContain("knee_flexion");
  });

  test("a sore back or hand rules replacements out too", async () => {
    const t = await readTraining(profile.id);
    expect(ids(offersFor(t, "horizontal_push", ex("chest_press"), { ...free, avoid: { hand: "none", back: true } })).sort()).toEqual(["barbell_bench_press", "chest_fly_machine", "db_floor_press", "incline_db_press", "incline_pushup", "pushup", "smith_bench_press", "smith_incline_press"]);
    expect(offersFor(t, "horizontal_push", ex("leg_press"), { ...free, avoid: { hand: "both", back: false } })).toEqual([]);
  });

  test("moves that are not back-safe are offered to everyone, except when pregnant or breastfeeding (FB-019)", async () => {
    const t = await readTraining(profile.id);
    const off = { ...free, avoid: { hand: "none" as const, back: false, noHeavy: true } };
    expect(ids(offersFor(t, "hinge", ex("glute_bridge"), free))).toEqual(expect.arrayContaining(["deadlift", "romanian_deadlift"]));
    expect(ids(offersFor(t, "hinge", ex("glute_bridge"), off)).sort()).toEqual(["box_pickup", "cable_pull_through", "glute_drive_machine"]);
    for (const p of ["squat", "horizontal_pull", "vertical_push"]) for (const e of offersFor(t, p, ex("leg_curl"), off)) expect(e.heavy_back, e.id).toBeUndefined();
  });

  test("the Smith machine: seated press unless the back is sore, loaded like a machine (FB-044)", async () => {
    const t = await readTraining(profile.id);
    const press = (o = {}) => ids(offersFor(t, "vertical_push", ex("shoulder_press"), { ...free, ...o }));
    expect(press()).toContain("smith_shoulder_press");
    expect(ex("smith_shoulder_press").heavy_back).toBeUndefined();
    expect(press({ avoid: { hand: "none", back: true } })).not.toContain("smith_shoulder_press");
    const s = await startSession(profile, "A", false);
    await swapToday(profile, s.id, "chest_press", "smith_shoulder_press", "bored");
    expect((await today(s.id)).items.find((i) => i.slot === "chest_press")).toMatchObject({ kind: "machine", load: 10 });
  });

  test("a carry in a leg press slot counts seconds, and swapping back restores the leg press", async () => {
    const s = await startSession(profile, "B", false);
    await swapToday(profile, s.id, "leg_press", "suitcase_carry", "bored");
    expect((await today(s.id)).items.find((i) => i.slot === "leg_press")).toMatchObject({ target: { seconds: 20, per: "side" }, load: 8, swappedFrom: "leg_press" });
    await new Promise((r) => setTimeout(r, 2)); // the latest swap wins, by time
    await swapToday(profile, s.id, "leg_press", "leg_press", "bored");
    expect((await today(s.id)).items.find((i) => i.slot === "leg_press")).toMatchObject({ exercise: { id: "leg_press" }, load: 40, swappedFrom: null });
  });
});

const renderAt = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
type U = ReturnType<typeof renderAt>;
type Q = ReturnType<typeof within>;
const click = (q: U | Q, name: string | RegExp) => {
  fireEvent.click(q.getByRole("button", { name }));
  flush();
};
/** FB-014: every section is on one page; the leg press card is the one these tests act in. */
async function toLegPress(u: U) {
  await u.findByRole("heading", { name: "Quick check first" });
  click(u, "Start session");
  await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
  const card = within(await u.findByRole("article", { name: "Leg press" }));
  await card.findByRole("button", { name: "Swap" });
  return card;
}
/** The swap sheet is rendered into the page body, outside the app container (FB-031). */
const page = () => within(document.body);
const cardOrder = (u: U) => u.getAllByRole("article").map((a) => a.getAttribute("aria-label"));

describe("swap on the exercise screen", () => {
  test("the card is titled by the muscle, with the exercise name and a swap icon below", async () => {
    const u = renderAt("/today");
    const c = await toLegPress(u);
    expect(c.getByRole("heading", { name: "Legs" })).toBeTruthy();
    expect(c.getByText("Leg press", { selector: "p" })).toBeTruthy();
    expect(c.queryByRole("button", { name: "Found it" })).toBeNull(); // FB-014: no machine question
    expect(c.queryByRole("button", { name: "See other angles" })).toBeNull();
  });

  test("swap opens a dialog with the options straight away, no reason asked", async () => {
    const u = renderAt("/today");
    const c = await toLegPress(u);
    click(c, "Swap");
    const d = within(await page().findByRole("dialog", { name: "Swap Leg press" }));
    expect(d.queryByText("Want something different")).toBeNull();
    expect(d.getByRole("img", { name: "Goblet squat to bench, moving from start to end" })).toBeTruthy();
    click(d, "Use Goblet squat to bench");
    expect(await u.findByRole("article", { name: "Goblet squat to bench" })).toBeTruthy();
    expect(page().queryByRole("dialog")).toBeNull();
    expect((within(u.getByRole("article", { name: "Goblet squat to bench" })).getByLabelText("Set 1 weight in kg") as HTMLInputElement).value).toBe("8");
    expect((await list("swaps"))[0]).toMatchObject({ from_exercise: "leg_press", to_exercise: "goblet_squat", reason: "bored" });
  });

  test("do another exercise first, from the swap dialog", async () => {
    const u = renderAt("/today");
    const c = await toLegPress(u);
    expect(cardOrder(u).indexOf("Leg press")).toBeLessThan(cardOrder(u).indexOf("Machine chest press"));
    click(c, "Swap");
    click(within(await page().findByRole("dialog")), "Do another exercise first");
    await waitFor(() => expect(cardOrder(u).indexOf("Machine chest press")).toBeLessThan(cardOrder(u).indexOf("Leg press")));
  });

  test("the exercise shows its moving photo once, not repeated as start and end slides", async () => {
    const u = renderAt("/today");
    const c = await toLegPress(u);
    const photo = c.getByRole("img", { name: "Leg press, moving from start to end" });
    expect([...photo.querySelectorAll("img")].map((i) => i.getAttribute("src"))).toEqual(["/media/exercises/Leg_Press/0.webp", "/media/exercises/Leg_Press/1.webp"]);
    expect(c.queryByRole("img", { name: "Start position" })).toBeNull();
    expect(c.getByText("Photos: free-exercise-db (public domain)")).toBeTruthy();
    expect(c.queryByRole("img", { name: "Photo coming soon" })).toBeNull();
  });

  test("+ Set adds a row for today, and the section isn't done until it's logged", async () => {
    const u = renderAt("/today");
    const c = await toLegPress(u);
    expect(c.getByText("2 sets")).toBeTruthy();
    click(c, "Add a set");
    expect(c.getByText("3 sets")).toBeTruthy();
    expect(c.getByLabelText("Set 3 weight in kg")).toBeTruthy();
  });

  test("− Set takes a set off for today, down to one", async () => {
    const u = renderAt("/today");
    const c = await toLegPress(u);
    click(c, "Remove a set");
    expect(c.getByText("1 set")).toBeTruthy();
    expect(c.queryByLabelText("Set 2 weight in kg")).toBeNull();
    expect(c.getByRole("button", { name: "Remove a set" })).toHaveProperty("disabled", true);
  });

  test("removing the sets not done yet finishes the exercise; adding one opens it again", async () => {
    const u = renderAt("/today");
    const c = await toLegPress(u);
    click(c, "Log set 1");
    await c.findByRole("button", { name: /^Set 1 logged/ });
    click(c, "Remove a set");
    expect(await c.findByText("All sets done.")).toBeTruthy();
    expect(u.getByRole("tab", { name: /Leg press/ }).textContent).toMatch(/✓/);
    click(c, "Add a set");
    expect(c.queryByText("All sets done.")).toBeNull();
    expect(u.getByRole("tab", { name: /Leg press/ }).textContent).not.toMatch(/✓/);
  });

  test("a typed weight is logged even when ✓ is tapped right after; nonsense keeps the old one", async () => {
    const u = renderAt("/today");
    const c = await toLegPress(u);
    const kg = c.getByLabelText("Set 1 weight in kg") as HTMLInputElement;
    expect(kg.value).toBe("40");
    const type = (v: string) => {
      kg.value = v;
      fireEvent.change(kg);
      flush();
    };
    type("lots");
    expect(kg.value).toBe("40");
    expect(c.getByText(/Still at 40 kg/)).toBeTruthy();
    type("22,3");
    expect(kg.value).toBe("22.3");
    click(c, "Log set 1");
    await waitFor(async () => expect((await list("set_logs"))[0]).toMatchObject({ set_no: 1, weight_kg: 22.3, reps_in_reserve: null }));
    await waitFor(async () => expect((await list("exercise_settings")).filter((s) => s.exercise_id === "leg_press")).toMatchObject([{ current_weight_kg: 22.3 }]));
  });

  test("a double tap on ✓ logs the set once", async () => {
    const u = renderAt("/today");
    const c = await toLegPress(u);
    const check = c.getByRole("button", { name: "Log set 1" });
    fireEvent.click(check);
    fireEvent.click(check);
    flush();
    await c.findByRole("button", { name: /^Set 1 logged/ });
    expect(await list("set_logs")).toHaveLength(1);
  });

  test("pick another muscle group in the sheet; it starts at the same one", async () => {
    const u = renderAt("/today");
    const c = await toLegPress(u);
    click(c, "Swap");
    const d = within(await page().findByRole("dialog", { name: "Swap Leg press" }));
    const group = d.getByLabelText("Muscle group") as HTMLSelectElement;
    expect(group.selectedOptions[0]!.textContent).toBe("Legs");
    group.value = "horizontal_push";
    fireEvent.change(group);
    flush();
    // The chest press is already in today's session, so it isn't offered twice.
    expect(d.queryByRole("button", { name: "Use Machine chest press" })).toBeNull();
    click(d, "Use Dumbbell floor press");
    expect(await u.findByRole("article", { name: "Dumbbell floor press" })).toBeTruthy();
    expect(u.queryByRole("article", { name: "Leg press" })).toBeNull();
  });

  test("easy cardio shows its photo", async () => {
    const u = renderAt("/today");
    await toLegPress(u);
    const cardio = within(u.getByRole("article", { name: "Cardio" }));
    expect(cardio.getByRole("img", { name: "Easy cardio, moving from start to end" })).toBeTruthy();
  });
});
