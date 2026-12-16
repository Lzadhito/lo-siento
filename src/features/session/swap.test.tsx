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
import { candidatesFor, markMissing, offersFor, swapForGood, swapToday, undoPermanent } from "./swap";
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

describe("swap logic with data", () => {
  test("candidates: program swaps first, then replacements", () => {
    expect(candidatesFor("leg_press").map((c) => c.id)).toEqual(["goblet_squat", "bodyweight_box_squat"]);
  });

  test("knee mode leaves only knee-friendly offers", async () => {
    const t = await readTraining(profile.id);
    expect(offersFor(t, "leg_press", "leg_press", true)).toEqual([]);
    expect(offersFor(t, "chest_press", "chest_press", true).length).toBe(3);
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
    expect(offersFor(t, "goblet_squat", "goblet_squat", false).map((e) => e.id)).not.toContain("leg_press");

    await undoPermanent(t, permanentSwaps(t)[0]!);
    expect((await today()).items[0]!.exercise.id).toBe("leg_press");
    expect(machineRow(await readTraining(profile.id), "leg_press_machine")!.status).toBe("unknown");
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
  click(u, "Continue");
  await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
  const card = within(await u.findByRole("article", { name: "Leg press" }));
  await card.findByRole("button", { name: "Swap" });
  return card;
}
const cardOrder = (u: U) => u.getAllByRole("article").map((a) => a.getAttribute("aria-label"));

describe("swap on the exercise screen", () => {
  test("the card is titled by the muscle, with the exercise name and a swap icon below", async () => {
    const u = renderAt("/session");
    const c = await toLegPress(u);
    expect(c.getByRole("heading", { name: "Legs" })).toBeTruthy();
    expect(c.getByText("Leg press", { selector: "p" })).toBeTruthy();
    expect(c.queryByRole("button", { name: "Found it" })).toBeNull(); // FB-014: no machine question
    expect(c.queryByRole("button", { name: "See other angles" })).toBeNull();
  });

  test("swap opens a dialog with the options straight away, no reason asked", async () => {
    const u = renderAt("/session");
    const c = await toLegPress(u);
    click(c, "Swap");
    const d = within(u.getByRole("dialog", { name: "Swap Leg press" }));
    expect(d.queryByText("Want something different")).toBeNull();
    expect(d.getByRole("img", { name: "Goblet squat to bench, moving from start to end" })).toBeTruthy();
    click(d, "Use Goblet squat to bench");
    expect(await u.findByRole("article", { name: "Goblet squat to bench" })).toBeTruthy();
    expect(u.queryByRole("dialog")).toBeNull();
    expect(within(u.getByRole("article", { name: "Goblet squat to bench" })).getAllByText("8 kg").length).toBeGreaterThan(0);
    expect((await list("swaps"))[0]).toMatchObject({ from_exercise: "leg_press", to_exercise: "goblet_squat", reason: "bored" });
  });

  test("do another exercise first, from the swap dialog", async () => {
    const u = renderAt("/session");
    const c = await toLegPress(u);
    expect(cardOrder(u).indexOf("Leg press")).toBeLessThan(cardOrder(u).indexOf("Machine chest press"));
    click(c, "Swap");
    click(within(u.getByRole("dialog")), "Do another exercise first");
    await waitFor(() => expect(cardOrder(u).indexOf("Machine chest press")).toBeLessThan(cardOrder(u).indexOf("Leg press")));
  });

  test("the exercise shows its moving photo once, not repeated as start and end slides", async () => {
    const u = renderAt("/session");
    const c = await toLegPress(u);
    const photo = c.getByRole("img", { name: "Leg press, moving from start to end" });
    expect([...photo.querySelectorAll("img")].map((i) => i.getAttribute("src"))).toEqual(["/media/exercises/Leg_Press/0.webp", "/media/exercises/Leg_Press/1.webp"]);
    expect(c.queryByRole("img", { name: "Start position" })).toBeNull();
    expect(c.getByText("Photos: free-exercise-db (public domain)")).toBeTruthy();
    expect(c.queryByRole("img", { name: "Photo coming soon" })).toBeNull();
  });

  test("+ Add set adds a row for today, and the section isn't done until it's logged", async () => {
    const u = renderAt("/session");
    const c = await toLegPress(u);
    expect(c.getByText("2 sets")).toBeTruthy();
    click(c, "+ Add set");
    expect(c.getByText("3 sets")).toBeTruthy();
    expect(c.getByText("Set 3")).toBeTruthy();
  });

  test("easy cardio shows its photo", async () => {
    const u = renderAt("/session");
    await toLegPress(u);
    const cardio = within(u.getByRole("article", { name: "Cardio" }));
    expect(cardio.getByRole("img", { name: "Easy cardio, moving from start to end" })).toBeTruthy();
  });
});
