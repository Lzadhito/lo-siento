import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { finishSession, logSet, markTooEasy, pickNext, savePain, startSession, stopExerciseForPain } from "./actions";
import { readTraining } from "./history";
import { buildToday } from "./plan";

// FB-052: the two optional questions after a workout.
let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", {
    user_id: null, household_id: null, display_name: "Sam", sex: "M", birth_year: 1990, height_cm: 170, weight_kg: 70,
    activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
  await savePain(profile, null, "screening");
});

const app = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
const tap = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};
/** A finished A: chest press 3 x 10 at 40 kg, glute bridge 2 x 10 at bodyweight. */
async function workout(soreness: number | null = 1) {
  const s = await startSession(profile, "A", false);
  for (const n of [1, 2, 3]) await logSet(profile, s.id, "chest_press", "horizontal_push", n, 40, 10, null);
  for (const n of [1, 2]) await logSet(profile, s.id, "glute_bridge", "hinge", n, "bodyweight", 10, null);
  return { id: s.id, changes: await finishSession(profile, s.id, soreness) };
}
const plan = async (o: Partial<Parameters<typeof buildToday>[0]> = {}) =>
  buildToday({ profile, training: await readTraining(profile.id), now: new Date().toISOString(), lowEnergy: false, knee: "none", focus: "upper", ...o });
const item = (t: Awaited<ReturnType<typeof plan>>, id: string) => t.items.find((i) => i.exercise.id === id)!;

describe("too easy", () => {
  test("adds a step of weight, and takes it back", async () => {
    const { id, changes } = await workout();
    const chest = changes.find((c) => c.exerciseId === "chest_press")!;
    expect(chest).toMatchObject({ to: 40, ifTooEasy: { load: 42.5 } });
    await markTooEasy(profile, id, ["chest_press"], chest, true);
    const t = await plan();
    expect(item(t, "chest_press")).toMatchObject({ load: 42.5, sets: Math.max(t.sets, 3) });
    await markTooEasy(profile, id, [], chest, false);
    expect(item(await plan(), "chest_press").load).toBe(40);
  });

  test("a bodyweight move gets one more set, once, and none on a sore back or low-energy day", async () => {
    const { id, changes } = await workout();
    const bridge = changes.find((c) => c.exerciseId === "glute_bridge")!;
    expect(bridge.ifTooEasy).toBe("set");
    await markTooEasy(profile, id, ["glute_bridge"], bridge, true);
    const t = await plan({ focus: "legs" });
    expect(item(t, "glute_bridge").sets).toBe(t.sets + 1);
    expect(item(await plan({ focus: "legs", back: true }), "glute_bridge").sets).toBe(t.sets);
    const tired = await plan({ focus: "legs", lowEnergy: true });
    expect(item(tired, "glute_bridge").sets).toBe(tired.sets);

    const next = await startSession(profile, "B", false, "full", "legs");
    for (let n = 1; n <= t.sets + 1; n++) await logSet(profile, next.id, "glute_bridge", "hinge", n, "bodyweight", 10, null);
    await finishSession(profile, next.id, 1);
    const after = await plan({ focus: "legs" });
    expect(item(after, "glute_bridge").sets).toBe(after.sets);
  });

  test("is not asked for an exercise stopped for pain", async () => {
    const s = await startSession(profile, "A", false);
    await logSet(profile, s.id, "chest_press", "horizontal_push", 1, 40, 10, null);
    await stopExerciseForPain(profile, s.id, "chest_press");
    expect((await finishSession(profile, s.id, null))[0]).toMatchObject({ askTooEasy: false, ifTooEasy: null });
  });
});

describe("done screen", () => {
  test("asks both, saves each tap and shows what changes", async () => {
    const s = await startSession(profile, "A", false);
    for (const n of [1, 2, 3]) await logSet(profile, s.id, "chest_press", "horizontal_push", n, 40, 10, null);
    const screen = app("/session");
    tap(await waitFor(() => screen.getByRole("button", { name: "Finish session" })));
    const easy = within(await waitFor(() => screen.getByRole("group", { name: "Anything feel too easy?" })));
    const next = within(screen.getByRole("group", { name: "What do you want to train next?" }));
    expect(screen.getByText("Next time").parentElement!.textContent).toContain("Machine chest press: 40 kg");
    tap(easy.getByRole("button", { name: "Machine chest press" }));
    tap(next.getByRole("button", { name: "Legs & glutes" }));
    expect(screen.getByText("Next time").parentElement!.textContent).toContain("40 kg to 42.5 kg");
    const row = async () => (await list("workout_sessions"))[0]!;
    await waitFor(async () => expect(await row()).toMatchObject({ too_easy: ["chest_press"], next_focus: "legs" }));
    await waitFor(async () => expect((await list("exercise_settings"))[0]!.current_weight_kg).toBe(42.5));
    tap(next.getByRole("button", { name: "Legs & glutes" }));
    tap(easy.getByRole("button", { name: "Machine chest press" }));
    await waitFor(async () => expect(await row()).toMatchObject({ too_easy: [], next_focus: null }));
    await waitFor(async () => expect((await list("exercise_settings"))[0]!.current_weight_kg).toBe(40));
  });
});

describe("the picked body part on Today", () => {
  const tab = (screen: ReturnType<typeof app>, name: string) => within(screen.getByTestId("session-picker")).getByRole("radio", { name }) as HTMLInputElement;

  test("is selected, and Recommended is one tap away", async () => {
    await pickNext((await workout()).id, "legs");
    const screen = app("/today");
    await waitFor(() => expect(screen.getByTestId("brief-title").textContent).toBe("Legs & glutes"));
    expect(tab(screen, "Legs & glutes").checked).toBe(true);
    expect(screen.getByTestId("picked-note").textContent).toBe("You picked Legs & glutes after your last workout.");
    tap(tab(screen, "Recommended"));
    await waitFor(() => expect(screen.getByTestId("brief-title").textContent).toBe("Recommended"));
    expect(screen.queryByTestId("picked-note")).toBeNull();
  });

  test("still follows the quick check", async () => {
    await pickNext((await workout()).id, "legs");
    const screen = app("/today");
    await waitFor(() => screen.getByTestId("picked-note"));
    fireEvent.click(screen.getByLabelText("Knee hurts"));
    await waitFor(() => expect(screen.getByTestId("brief-title").textContent).toBe("Upper body"));
    expect(screen.queryByTestId("picked-note")).toBeNull();
  });

  test("is gone after the next workout", async () => {
    await pickNext((await workout()).id, "legs");
    await workout();
    const screen = app("/today");
    await waitFor(() => expect(screen.getByTestId("brief-title").textContent).toBe("Recommended"));
  });
});
