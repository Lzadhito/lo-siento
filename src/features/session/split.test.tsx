import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { findFocus } from "../../content";
import { db } from "../../data/db";
import { create, list, update } from "../../data/repo";
import type { Profile } from "../../data/types";
import { finishSession, logSet, startSession } from "./actions";
import { readTraining } from "./history";
import { dueInPackage, splitRound } from "./plan";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 170, weight_kg: 70,
  activity_factor: 1.375, sessions_per_week: 4, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", { ...base, workout_package: "upper_lower" });
});

const training = () => readTraining(profile.id);
/** A finished split session with one logged set, unless `empty`. */
async function train(n: number, empty = false) {
  const s = await startSession(profile, "A", false, "full", `upper_lower_${n}`);
  if (!empty) await logSet(profile, s.id, "chest_press", "horizontal_push", 1, 10, 10, 2);
  await finishSession(profile, s.id, 1);
  await new Promise((r) => setTimeout(r, 2));
}

describe("muscle rounds", () => {
  test("suggests an untrained muscle, also after a free pick or a repeat", async () => {
    expect(dueInPackage(profile, await training())).toBe("upper_lower_1");
    await train(3);
    expect(dueInPackage(profile, await training())).toBe("upper_lower_5");
    await train(3);
    await train(5);
    expect(dueInPackage(profile, await training())).toBe("upper_lower_1");
    expect(splitRound(profile, await training())!.done).toEqual(["Back", "Arms"]);
  });

  test("the round ends when every muscle was trained", async () => {
    for (const n of [2, 1, 5, 3]) await train(n);
    expect(splitRound(profile, await training())).toMatchObject({ done: [], justCompleted: true, next: "upper_lower_5" });
  });

  test("a workout from the old Glutes day counts as Legs and keeps its name", async () => {
    await train(1);
    await train(4);
    expect(splitRound(profile, await training())).toMatchObject({ done: ["Chest", "Legs"], last: "Legs", next: "upper_lower_3" });
    expect(findFocus("upper_lower_4")!.name).toBe("Full body split: Glutes");
    expect(findFocus("upper_lower_5")!.muscle).toBe("Arms");
  });

  test("a session with no logged set doesn't count; other packages have no rounds", async () => {
    await train(1, true);
    expect(dueInPackage(profile, await training())).toBe("upper_lower_1");
    expect(splitRound({ ...profile, workout_package: "functional" }, await training())).toBeNull();
  });
});

test("Today names the last muscle and lets any muscle be picked", async () => {
  await train(1);
  const u = render(() => <App Router={createAppRouter(memoryHistory("/today"))} />);
  await waitFor(() => expect(u.getByTestId("muscle-line").textContent).toBe("Last time: Chest. Next up: Legs."));
  expect(u.getByTestId("package-place").textContent).toBe("Legs");
  const chest = [...u.getByTestId("muscle-picker").querySelectorAll("button")][0]!;
  expect(chest.textContent).toContain("✓");
  expect(chest.classList.contains("btn-success")).toBe(true);
  fireEvent.click(chest);
  flush();
  expect(u.getByTestId("package-place").textContent).toBe("Chest");
  expect(chest.getAttribute("aria-pressed")).toBe("true");
});

describe("a split day that doesn't fit today waits", () => {
  const today = () => render(() => <App Router={createAppRouter(memoryHistory("/today"))} />);
  const days = (u: ReturnType<typeof today>) => [...u.getByTestId("muscle-picker").querySelectorAll("button")];

  test("knee hurts on Climb day: Pull is suggested and Climb stays untrained", async () => {
    await update("profiles", profile.id, { workout_package: "functional_split" });
    const s = await startSession(profile, "A", false, "full", "functional_split_1");
    await logSet(profile, s.id, "db_floor_press", "horizontal_push", 1, 10, 10, 2);
    await finishSession(profile, s.id, 1);
    const u = today();
    await waitFor(() => expect(u.getByTestId("muscle-line").textContent).toBe("Last time: Push. Next up: Climb."));
    fireEvent.click(u.getByLabelText("Knee hurts"));
    flush();
    await waitFor(() => expect(u.getByTestId("muscle-line").textContent).toBe("Last time: Push. Next up: Pull."));
    expect(u.getByTestId("package-place").textContent).toBe("Pull");
    expect(days(u).map((b) => b.disabled)).toEqual([false, true, false, false]);
    expect(splitRound((await list("profiles"))[0]!, await training())!.done).toEqual(["Push"]);
  });

  test("knee hurts on Legs day of the full body split: Back is suggested", async () => {
    await train(1);
    const u = today();
    await waitFor(() => expect(u.getByTestId("package-place").textContent).toBe("Legs"));
    fireEvent.click(u.getByLabelText("Knee hurts"));
    flush();
    await waitFor(() => expect(u.getByTestId("package-place").textContent).toBe("Back"));
  });
});

describe("Push & Pull picks Push or Pull", () => {
  beforeEach(async () => {
    await update("profiles", profile.id, { workout_package: "push_pull" });
    profile = { ...profile, workout_package: "push_pull" };
  });

  test("the due day follows the last one; Push and Pull can be picked in any order", async () => {
    expect(dueInPackage(profile, await training())).toBe("push_pull_1");
    await train2(1);
    expect(dueInPackage(profile, await training())).toBe("push_pull_2");
    expect(splitRound(profile, await training())).toMatchObject({ last: "Push", nextLabel: "Pull", sessionOf: { Push: "push_pull_3", Pull: "push_pull_2" } });
    await train2(2);
    // Both labels trained: the round is complete, and the next is a Push.
    expect(splitRound(profile, await training())).toMatchObject({ done: [], justCompleted: true, nextLabel: "Push" });
    expect(dueInPackage(profile, await training())).toBe("push_pull_3");
  });
});

async function train2(n: number) {
  const s = await startSession(profile, "A", false, "full", `push_pull_${n}`);
  await logSet(profile, s.id, "chest_press", "horizontal_push", 1, 10, 10, 2);
  await finishSession(profile, s.id, 1);
  await new Promise((r) => setTimeout(r, 2));
}
