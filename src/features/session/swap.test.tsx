import { fireEvent, render, waitFor } from "@solidjs/testing-library";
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
const click = (u: U, name: string | RegExp) => {
  fireEvent.click(u.getByRole("button", { name }));
  flush();
};
async function toLegPress(u: U) {
  await u.findByRole("heading", { name: "Quick check first" });
  click(u, "Continue");
  await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
  click(u, "Done, next");
  await u.findByRole("heading", { name: "Core" });
  click(u, "Done, next");
  await u.findByRole("heading", { name: "What's next?" });
  click(u, /^Leg press/);
  await u.findByRole("heading", { name: "Leg press" });
  await u.findByRole("button", { name: "Swap" });
}

describe("swap on the exercise screen", () => {
  test("bored: pick a replacement and it shows with its own load", async () => {
    const u = renderAt("/session");
    await toLegPress(u);
    click(u, "Swap");
    click(u, "Want something different");
    click(u, "Use Goblet squat to bench");
    expect(await u.findByRole("heading", { name: "Goblet squat to bench" })).toBeTruthy();
    expect(u.getByText("8 kg")).toBeTruthy();
    expect((await list("swaps"))[0]).toMatchObject({ from_exercise: "leg_press", to_exercise: "goblet_squat", reason: "bored" });
  });

  test("in use: do another exercise first", async () => {
    const u = renderAt("/session");
    await toLegPress(u);
    click(u, "Swap");
    click(u, "Someone's using it");
    click(u, "Do another exercise first");
    expect(await u.findByRole("heading", { name: "Machine chest press" })).toBeTruthy();
  });

  test("can't find it: marks the machine and offers other options, including a different machine", async () => {
    const u = renderAt("/session");
    await toLegPress(u);
    click(u, "Can't find it");
    await waitFor(async () => expect((await list("gym_machines"))[0]).toMatchObject({ status: "not_found_yet", miss_count: 1 }));
    expect(u.getByRole("button", { name: "Use Goblet squat to bench" })).toBeTruthy();
    click(u, "I see a different machine");
    expect(u.getByRole("list", { name: "Other machines" })).toBeTruthy();
  });

  test("found it hides the question", async () => {
    const u = renderAt("/session");
    await toLegPress(u);
    click(u, "Found it");
    await waitFor(() => expect(u.queryByRole("button", { name: "Found it" })).toBeNull());
    expect((await list("gym_machines"))[0]!.status).toBe("found");
  });

  test("see other angles opens the gallery", async () => {
    const u = renderAt("/session");
    await toLegPress(u);
    click(u, "See other angles");
    const start = u.getByRole("img", { name: "Start position" }) as HTMLImageElement;
    expect(start.getAttribute("src")).toBe("/media/exercises/Leg_Press/0.webp");
    expect(u.getByRole("img", { name: "End position" }).getAttribute("src")).toBe("/media/exercises/Leg_Press/1.webp");
    expect(u.getByText("Photos: free-exercise-db (public domain)")).toBeTruthy();
  });

  test("the exercise shows its moving photo, not a placeholder", async () => {
    const u = renderAt("/session");
    await toLegPress(u);
    expect(u.getByRole("img", { name: "Leg press, moving from start to end" })).toBeTruthy();
    expect(u.queryByRole("img", { name: "Photo coming soon" })).toBeNull();
  });
});
