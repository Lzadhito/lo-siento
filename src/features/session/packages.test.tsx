import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { guideline, packages } from "../../content";
import { db } from "../../data/db";
import { create, list, update } from "../../data/repo";
import type { Profile } from "../../data/types";
import { finishSession, logSet, savePain, startSession } from "./actions";
import { readTraining } from "./history";
import { buildToday, dueInPackage, isBodyweightOnly, takesKg, type TodayInput } from "./plan";
import { isPicked, packageCard, pickPackage } from "../../test-packages";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 170, weight_kg: 70,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", { ...base, workout_package: "functional" });
});

const training = () => readTraining(profile.id);
const plan = async (focus: string | null, o: Partial<TodayInput> = {}) =>
  buildToday({ profile, training: await training(), now: new Date().toISOString(), lowEnergy: false, knee: "none", focus, ...o });
const ids = (t: { items: { exercise: { id: string }; skipped: boolean }[] }) => t.items.filter((i) => !i.skipped).map((i) => i.exercise.id);

describe("calisthenics (FB-093)", () => {
  const moves = ["pushup", "pike_pushup", "bench_dip", "negative_pullup"];

  test("the new moves have no kg field and the app never adds weight to them", () => {
    for (const id of moves) {
      expect(takesKg(id), id).toBe(false);
      expect(isBodyweightOnly(id), id).toBe(true);
    }
  });

  test("the newcomer level keeps the harder moves out", () => {
    const moves_in = (id: string) => packages.find((p) => p.id === id)!.sessions.flatMap((s) => s.items.map((i) => i.exercise));
    for (const id of ["pike_pushup", "bench_dip", "negative_pullup"]) {
      expect(moves_in("calisthenics"), id).not.toContain(id);
      expect(moves_in("calisthenics_pro"), id).toContain(id);
    }
  });

  test("one card, with a button for each level", async () => {
    const screen = render(() => <App Router={createAppRouter(memoryHistory("/today"))} />);
    await screen.findByRole("button", { name: "Packages" });
    pickPackage("Experienced");
    await waitFor(async () => expect((await db.profiles.get(profile.id))!.workout_package).toBe("calisthenics_pro"));
  });
});

describe("the plan of a package session", () => {
  test("the due session follows the finished ones; A and B keep their turn", async () => {
    expect(dueInPackage(profile, await training())).toBe("functional_1");
    const s = await startSession(profile, "A", false, "full", "functional_1");
    await logSet(profile, s.id, "goblet_squat", "squat", 1, 10, 10, 2);
    await finishSession(profile, s.id, 1);
    expect(dueInPackage(profile, await training())).toBe("functional_2");
    expect((await plan(null)).template).toBe("A");
  });

  test("no package, or one this version doesn't know, means A and B", async () => {
    expect(dueInPackage({ ...profile, workout_package: null }, await training())).toBeNull();
    expect(dueInPackage({ ...profile, workout_package: "from_the_future" }, await training())).toBeNull();
  });

  test("new moves bring their own start loads", async () => {
    const t = await plan("functional_3");
    expect(t.focus).toEqual({ id: "functional_3", name: "Functional 3" });
    expect(t.items.map((i) => i.load)).toEqual([40, 10, 8, "bodyweight", "bodyweight", 15, 4, "bodyweight"]);
  });

  test("back hurts: supported stand-ins", async () => {
    const t = await plan("functional_1", { back: true });
    expect(ids(t)).toContain("bodyweight_box_squat");
    expect(ids(t)).toContain("dead_bug");
    for (const s of packages.flatMap((p) => p.sessions)) for (const i of (await plan(s.id, { back: true })).items) if (!i.skipped) expect(i.exercise.loads_back, i.exercise.id).toBeUndefined();
  });

  test("knee mode without pain today: the one-legged moves become the squat to bench", async () => {
    const s = await startSession(profile, "A", false);
    await savePain(profile, s.id, "knee", { score: 4 });
    await finishSession(profile, s.id, 1);
    expect(ids(await plan("functional_2"))[0]).toBe("bodyweight_box_squat");
    expect(ids(await plan("functional_3"))[0]).toBe("leg_press");
    expect(ids(await plan("functional_1"))[0]).toBe("goblet_squat");
  });

  test("knee hurts today: no leg training at all", async () => {
    expect(ids(await plan("functional_2", { knee: "stop_legs" }))).toEqual(["db_floor_press", "lat_pulldown", "suitcase_carry", "landmine_press", "reverse_wrist_curl"]);
  });

  test("the 30-minute version keeps the first three", async () => {
    expect(ids(await plan("functional_1", { short: true }))).toEqual(["goblet_squat", "incline_pushup", "chest_supported_db_row"]);
  });
});

describe("set counts and the ease-in", () => {
  test("small moves stay at 2 sets when the main ones go to 3", async () => {
    const now = new Date();
    const first = await startSession(profile, "A", false, "full", "functional_1");
    await finishSession(profile, first.id, 1);
    const t = await plan("functional_1", { now: new Date(now.getTime() + 8 * 86_400_000).toISOString() });
    expect(t.items.map((i) => i.sets)).toEqual([3, 3, 3, 3, 3, 2, 2, 2]);
  });

  test("more than 2 weeks off: 2 sets of everything", async () => {
    const first = await startSession(profile, "A", false, "full", "functional_1");
    await finishSession(profile, first.id, 1);
    const t = await plan("functional_2", { now: new Date(Date.now() + 16 * 86_400_000).toISOString() });
    expect(new Set(t.items.map((i) => i.sets))).toEqual(new Set([2]));
  });

  test("Functional asks for 12-15 reps and adds no weight for 4 weeks, then 10-12", async () => {
    const early = await plan("functional_1");
    expect(early.easing).toBe(true);
    expect(early.items[0]).toMatchObject({ held: true, target: { reps: { min: 12, max: 15 } }, startReps: [12, 12] });
    expect(early.cooldown.map((e) => e.id)).toEqual(expect.arrayContaining(["hip_flexor_stretch", "open_book_stretch"]));
    const first = await startSession(profile, "A", false, "full", "functional_1");
    await finishSession(profile, first.id, 1);
    const later = await plan("functional_2", { now: new Date(Date.now() + 29 * 86_400_000).toISOString() });
    expect(later.easing).toBe(false);
    expect(later.items[2]).toMatchObject({ target: { reps: { min: 10, max: 12 } } });
    expect((await plan("push_pull_1")).easing).toBe(false);
  });

  test("Quick and Split share the first 4 weeks", async () => {
    const first = await startSession(profile, "A", false, "full", "functional_1");
    await finishSession(profile, first.id, 1);
    const now = new Date(Date.now() + 29 * 86_400_000).toISOString();
    expect((await plan("functional_split_1", { now })).easing).toBe(false);
    expect((await plan("functional_split_1")).easing).toBe(true);
  });

  test("weeks done in Split count for Quick too", async () => {
    const first = await startSession(profile, "A", false, "full", "functional_split_1");
    await finishSession(profile, first.id, 1);
    expect((await plan("functional_1", { now: new Date(Date.now() + 29 * 86_400_000).toISOString() })).easing).toBe(false);
  });

  test("a saved Gentle strength pick follows Functional, and its weeks count", async () => {
    await update("profiles", profile.id, { workout_package: "gentle" });
    const old = await startSession(profile, "A", false, "full", "gentle_1");
    await finishSession(profile, old.id, 1);
    expect(dueInPackage((await list("profiles"))[0]!, await training())).toBe("functional_1");
    expect((await plan("functional_1", { now: new Date(Date.now() + 29 * 86_400_000).toISOString() })).easing).toBe(false);
  });
});

describe("the picker on Today", () => {
  const open = () => render(() => <App Router={createAppRouter(memoryHistory("/today"))} />);
  const click = (el: Element) => {
    fireEvent.click(el);
    flush();
  };
  test("pick Functional, then go back to Full body", async () => {
    await update("profiles", profile.id, { workout_package: null });
    const u = open();
    await waitFor(() => expect(u.getByTestId("brief-title").textContent).toBe("Recommended"));
    expect(u.queryByTestId("package-place")).toBeNull();
    expect(isPicked("Full body")).toBe(true);
    pickPackage("Functional");
    await waitFor(() => expect(u.getByTestId("brief-title").textContent).toBe("Functional"));
    expect(u.getByTestId("package-place").textContent).toBe("1 of 3");
    expect((await list("profiles"))[0]!.workout_package).toBe("functional");

    pickPackage("Full body");
    await waitFor(() => expect(u.getByTestId("brief-title").textContent).toBe("Recommended"));
    const sent = (await db.outbox.toArray()).map((e) => (e.payload as { workout_package?: string | null }).workout_package);
    // Null is sent, not left out. The outbox has no fixed order.
    expect(sent).toContain(null);
    expect((await list("profiles"))[0]!.workout_package).toBeNull();
  });

  test("the guideline source opens over the picker and closes on its own", async () => {
    const u = open();
    await waitFor(() => u.getByTestId("brief-title"));
    const dialog = (name: string) => document.body.querySelector(`[role="dialog"][aria-label="${name}"]`);
    packageCard("Functional");
    click([...document.body.querySelectorAll("button")].find((b) => b.textContent === guideline.title)!);
    expect(dialog(guideline.title)!.querySelector("a")!.getAttribute("href")).toBe(guideline.url);
    expect(dialog(guideline.title)!.textContent).toContain("not checked by ACSM");
    click([...dialog(guideline.title)!.querySelectorAll("button")].find((b) => b.textContent === "Got it")!);
    expect(dialog(guideline.title)).toBeNull();
    expect(dialog("Pick a package")).toBeTruthy();
  });

  test("a day under Just today is for this session only: the package stays yours", async () => {
    const u = open();
    await waitFor(() => expect(u.getByTestId("brief-title").textContent).toBe("Functional"));
    pickPackage("Chest");
    expect(u.getByTestId("brief-title").textContent).toBe("Chest");
    expect(isPicked("Chest")).toBe(true);
    expect(isPicked("Functional")).toBe(false);
    expect(packageCard("Functional").classList.contains("btn-primary")).toBe(true);
    expect((await list("profiles"))[0]!.workout_package).toBe("functional");
    pickPackage("Functional");
    expect(u.getByTestId("package-place").textContent).toBe("1 of 3");
  });

  test("Powerlifting is not on the list while pregnant or breastfeeding", async () => {
    await update("profiles", profile.id, { is_pregnant_or_breastfeeding: true });
    const u = open();
    await waitFor(() => u.getByTestId("brief-title"));
    expect(packageCard("Barbell")).toBeTruthy();
    expect(() => packageCard("Powerlifting")).toThrow();
  });

  test("a hurt hand turns today into Legs & glutes", async () => {
    const u = open();
    await waitFor(() => expect(u.getByTestId("brief-title").textContent).toBe("Functional"));
    click(u.getByLabelText(/Hand or wrist hurts/));
    await waitFor(() => expect(u.getByTestId("brief-title").textContent).toBe("Legs & glutes"));
  });
});
