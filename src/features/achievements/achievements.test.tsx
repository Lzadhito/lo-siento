import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create } from "../../data/repo";
import type { Profile } from "../../data/types";
import { jakartaDay } from "../../domain/friends/ask";
import { markSeen, readSeen } from "./seen";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 2, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const renderAt = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
let profile: Profile;

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  localStorage.clear();
  profile = await create("profiles", base);
});

async function finished(at: string, opts: { kg?: number; open?: boolean } = {}) {
  const s = await create("workout_sessions", { profile_id: profile.id, template: "A", variant: "full", started_at: at, finished_at: opts.open ? null : at, soreness: 2, back_note: null });
  await create("set_logs", { profile_id: profile.id, session_id: s.id, exercise_id: "leg_press", pattern: "squat", set_no: 1, weight_kg: opts.kg ?? 40, reps: 10, reps_in_reserve: 2 });
  return s;
}
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

describe("achievements screen", () => {
  test("shows unlocked and ahead, with counts", async () => {
    markSeen(profile.id, []);
    await finished(daysAgo(3), { kg: 40 });
    await finished(daysAgo(1), { kg: 42.5 });
    const u = renderAt("/achievements");
    expect(await u.findByRole("listitem", { name: "First workout, unlocked" })).toBeTruthy();
    expect(u.getByRole("listitem", { name: "Going up, unlocked" })).toBeTruthy();
    expect(u.getByRole("listitem", { name: "High five" })).toBeTruthy();
    expect(u.getByText("2 of 5")).toBeTruthy();
  });
});

describe("reward moment", () => {
  test("a Together day is celebrated once, with the friends' names (FB-049)", async () => {
    markSeen(profile.id, []);
    const day = jakartaDay(new Date());
    await db.together_days.bulkPut([{ day, user_id: "bo", display_name: "Bo" }, { day, user_id: "cy", display_name: "Cy" }]);
    const u = renderAt("/");
    const dialog = await u.findByRole("dialog", { name: "Reward moment" });
    expect(dialog.textContent).toContain("Together day with Bo and Cy");
    expect(dialog.textContent).toContain("You all moved today.");
    fireEvent.click(u.getByRole("button", { name: "Nice!" }));
    flush();
    await waitFor(() => expect(u.queryByRole("dialog", { name: "Reward moment" })).toBeNull());
    await db.together_days.put({ day, user_id: "di", display_name: "Di" });
    await new Promise((r) => setTimeout(r, 30));
    flush();
    expect(u.queryByRole("dialog", { name: "Reward moment" })).toBeNull();
  });

  test("first look on a phone marks old history as seen, without a moment", async () => {
    await finished(daysAgo(1));
    const u = renderAt("/");
    await waitFor(() => expect(readSeen(profile.id)?.has("first-session")).toBe(true));
    expect(u.queryByRole("dialog", { name: "Reward moment" })).toBeNull();
  });

  test("celebrates a new unlock once, with the person's own reward", async () => {
    markSeen(profile.id, []);
    await create("rewards", { profile_id: profile.id, milestone_type: "sessions", milestone_value: 1, text: "new gym shoes", shared: false, claimed_at: null });
    await finished(daysAgo(1));
    const u = renderAt("/");
    const dialog = await u.findByRole("dialog", { name: "Reward moment" });
    expect(dialog.textContent).toContain("First workout");
    expect(dialog.textContent).toContain("new gym shoes");
    fireEvent.click(u.getByRole("button", { name: "Nice!" }));
    flush();
    await waitFor(() => expect(u.queryByRole("dialog", { name: "Reward moment" })).toBeNull());
    expect(readSeen(profile.id)?.has("first-session")).toBe(true);
  });

  test("waits while a session is open", async () => {
    markSeen(profile.id, []);
    await create("food_logs", { profile_id: profile.id, eaten_at: daysAgo(0), text: "rice", items: [], kcal: 200, protein_g: 4, source: "manual", status: "ok", corrected: false });
    await finished(daysAgo(0), { open: true });
    const u = renderAt("/");
    expect(await u.findByRole("heading", { name: "Side Quest" })).toBeTruthy();
    await new Promise((r) => setTimeout(r, 50));
    expect(u.queryByRole("dialog", { name: "Reward moment" })).toBeNull();
  });
});
