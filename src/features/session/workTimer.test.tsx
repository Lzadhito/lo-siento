import { cleanup, fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { startSession } from "./actions";
import { holdOf } from "./plan";

/** FB-074. Only the clock is moved; the 250 ms tick is real, so the database keeps working. */
let profile: Profile;
let ahead = 0;
const realNow = Date.now.bind(Date);
beforeEach(async () => {
  ahead = 0;
  vi.spyOn(Date, "now").mockImplementation(() => realNow() + ahead);
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", {
    user_id: null, household_id: null, display_name: "Sam", sex: "M", birth_year: 1990, height_cm: 170, weight_kg: 70,
    activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

async function open(name: string, focus: "legs" | "upper" = "upper") {
  await startSession(profile, "A", false, "full", focus);
  const screen = render(() => <App Router={createAppRouter(memoryHistory("/session"))} />);
  return within(await waitFor(() => screen.getByRole("article", { name })));
}
const tap = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};
const page = within(document.body);
const bar = () => within(page.getByRole("timer", { name: "Exercise timer" }));
const reps = async () => (await list("set_logs")).map((s) => s.reps);

describe("a carry with a countdown", () => {
  test("gets ready, counts down, logs the set and starts the rest", async () => {
    const card = await open("Farmer carry");
    tap(card.getByRole("button", { name: "Start timer: set 1, 30 s" }));
    expect(bar().getByText("Get ready")).toBeTruthy();
    ahead += 6_000;
    await waitFor(() => expect(bar().getByText("Go")).toBeTruthy());
    expect(await reps()).toEqual([]);
    ahead += 30_000;
    await waitFor(async () => expect(await reps()).toEqual([30]));
    await waitFor(() => expect(page.getByRole("timer", { name: "Rest" })).toBeTruthy());
    expect(page.queryByRole("timer", { name: "Exercise timer" })).toBeNull();
    await waitFor(() => expect(card.getByRole("button", { name: "Start timer: set 2, 30 s" })).toBeTruthy());
  });

  test("Done early logs the seconds done", async () => {
    const card = await open("Farmer carry");
    tap(card.getByRole("button", { name: /Start timer/ }));
    tap(bar().getByRole("button", { name: "Go now" }));
    ahead += 12_000;
    tap(bar().getByRole("button", { name: "Done" }));
    await waitFor(async () => expect(await reps()).toEqual([12]));
  });

  test("cancelled: nothing is logged", async () => {
    const card = await open("Farmer carry");
    tap(card.getByRole("button", { name: /Start timer/ }));
    tap(bar().getByRole("button", { name: "Cancel timer" }));
    ahead += 60_000;
    await new Promise((r) => setTimeout(r, 400));
    expect(page.queryByRole("timer")).toBeNull();
    expect(await reps()).toEqual([]);
  });

  test("a set checked by hand ends the countdown and is logged once", async () => {
    const card = await open("Farmer carry");
    tap(card.getByRole("button", { name: /Start timer/ }));
    tap(card.getByRole("button", { name: "Log set 1" }));
    await waitFor(() => expect(page.queryByRole("timer", { name: "Exercise timer" })).toBeNull());
    ahead += 60_000;
    await new Promise((r) => setTimeout(r, 400));
    expect(await reps()).toEqual([30]);
  });
});

test("a one-sided carry does both sides and logs one set", async () => {
  const card = await open("Suitcase carry", "legs");
  tap(card.getByRole("button", { name: "Start timer: set 1, 20 s each side" }));
  ahead += 26_000;
  await waitFor(() => expect(bar().getByText("Switch sides")).toBeTruthy());
  ahead += 25_000;
  await waitFor(async () => expect(await reps()).toEqual([20]));
});

test("warm-up, core holds, cardio and stretches have one; moves counted in reps don't", async () => {
  await open("Core");
  for (const name of [/^Start timer: Easy bike, 5:00$/, /^Start timer: Curl-up, 10 s$/, /^Start timer: Bird dog, 10 s each side$/, /^Start timer: Easy cardio, 10:00$/, /^Start timer: Calf stretch, 15 s each side$/])
    expect(page.getAllByRole("button", { name }).length, String(name)).toBe(1);
  expect(holdOf("dead_bug")).toBeNull();
  tap(page.getByRole("button", { name: /Start timer: Easy bike/ }));
  expect(bar().getByText("5:00")).toBeTruthy();
  ahead += 301_000;
  await waitFor(() => expect(page.queryByRole("timer")).toBeNull());
  expect(await reps()).toEqual([]);
});
