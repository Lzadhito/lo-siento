import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { finishSession, logSet, savePain, startSession } from "./actions";

let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", {
    user_id: null, household_id: null, display_name: "Sam", sex: "M", birth_year: 1990, height_cm: 170, weight_kg: 70,
    activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
  await savePain(profile, null, "screening");
});

/** One finished A with chest presses of 12 and 11, then B, so A is next again. The other chest moves had their turn since (FB-073). */
async function history() {
  const a = await startSession(profile, "A", false);
  await logSet(profile, a.id, "chest_press", "horizontal_push", 1, 20, 12, 2);
  await logSet(profile, a.id, "chest_press", "horizontal_push", 2, 20, 11, 2);
  await finishSession(profile, a.id, 1);
  const b = await startSession(profile, "B", false);
  await logSet(profile, b.id, "cable_row", "horizontal_pull", 1, 25, 10, 2);
  for (const id of ["db_floor_press", "cable_chest_press"]) await logSet(profile, b.id, id, "horizontal_push", 1, 8, 10, 2);
  await finishSession(profile, b.id, 1);
}

async function open() {
  await startSession(profile, "A", false);
  const screen = render(() => <App Router={createAppRouter(memoryHistory("/session"))} />);
  const card = await waitFor(() => within(screen.getByRole("article", { name: "Machine chest press" })));
  return { screen, card };
}

const tap = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};

describe("last time on the card (FB-016, FB-017)", () => {
  test("shows last time, and each set starts from the same set then", async () => {
    await history();
    const { card } = await open();
    expect(card.getByTestId("last-time").textContent).toBe("Last time: 20 kg, 12, 11 reps");
    // FB-045: one more rep, in words only. The row still starts at last time's 12.
    expect(card.getByText("· goal 12, 12 reps")).toBeTruthy();
    tap(card.getByRole("button", { name: "Log set 1" }));
    await waitFor(() => expect(card.getByRole("button", { name: "Log set 2" })).toBeTruthy());
    tap(card.getByRole("button", { name: "More reps" }));
    tap(card.getByRole("button", { name: "Log set 2" }));
    await waitFor(async () => {
      const open = (await list("workout_sessions")).find((s) => !s.finished_at)!.id;
      const logged = await list("set_logs", (s) => s.session_id === open);
      expect(logged.map((s) => s.reps).sort()).toEqual([12, 12]);
    });
  });
});

describe("cooldown and weak muscles (FB-018, FB-015)", () => {
  test("the cooldown is offered but not counted", async () => {
    const { screen } = await open();
    const cooldown = within(screen.getByRole("article", { name: "Cooldown" }));
    expect(cooldown.getByText("Optional")).toBeTruthy();
    expect(cooldown.getByRole("tab", { name: "Calf stretch" })).toBeTruthy();
    expect(cooldown.queryByRole("tab", { name: "Easy walk" })).toBeNull(); // cardio counts as the walk (27 Dec)
    // FB-060: a photo and one short line per move, no list of steps.
    expect(cooldown.getAllByRole("group")).toHaveLength(3);
    expect(cooldown.getAllByRole("img", { name: /moving from start to end/ })).toHaveLength(3);
    expect(cooldown.queryByRole("list")).toBeNull();
    // Only the photos (FB-069) and the timers (FB-074) can be tapped; there is no button to finish it.
    expect(cooldown.getAllByRole("button").every((b) => /, full screen$|^Start timer: /.test(b.getAttribute("aria-label") ?? ""))).toBe(true);
    expect(screen.getByText("0 of 10 done")).toBeTruthy();
  });

  test("chips mark a trained muscle after finishing", async () => {
    const { screen, card } = await open();
    tap(card.getByRole("button", { name: "Log set 1" }));
    tap(await waitFor(() => screen.getByRole("button", { name: "Finish session" })));
    const weak = within(await waitFor(() => screen.getByRole("group", { name: "Any muscle still feel weak?" })));
    const chip = weak.getByRole("button", { name: "Chest" });
    expect(chip.getAttribute("aria-pressed")).toBe("false");
    tap(chip);
    const marks = async () => (await list("workout_sessions")).map((s) => s.weak_muscles);
    await waitFor(async () => expect(await marks()).toContainEqual(["horizontal_push"]));
    tap(chip);
    await waitFor(async () => expect(await marks()).toContainEqual([]));
  });
});
