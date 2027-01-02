import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { buildToday } from "../session/plan";
import { readTraining } from "../session/history";
import * as copy from "./copy";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 2, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const renderAt = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
const click = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};
const type = (el: HTMLElement, value: string) => {
  fireEvent.input(el, { target: { value } });
  flush();
};
let profile: Profile;

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", base);
});

async function finished(at: string, withSet = true) {
  const s = await create("workout_sessions", { profile_id: profile.id, template: "A", variant: "full", started_at: at, finished_at: at, soreness: 2, back_note: null });
  if (withSet) await create("set_logs", { profile_id: profile.id, session_id: s.id, exercise_id: "leg_press", pattern: "squat", set_no: 1, weight_kg: 40, reps: 10, reps_in_reserve: 2 });
  return s;
}
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

describe("short version", () => {
  test("3 weighted exercises, short warm-up, no cardio", async () => {
    const t = buildToday({ profile, training: await readTraining(profile.id), now: new Date().toISOString(), lowEnergy: false, knee: "none", short: true });
    expect(t.items).toHaveLength(3);
    expect(t.warmupMinutes).toBe(3);
  });

  test("starting from the link saves a short session", async () => {
    const u = renderAt("/today?short=1");
    click(await u.findByRole("button", { name: "Start session" }));
    expect(await u.findByRole("heading", { name: "Warm-up, 3 minutes" })).toBeTruthy();
    await waitFor(async () => expect((await list("workout_sessions"))[0]?.variant).toBe("short"));
  });
});

describe("this week on Home", () => {
  test("this week and the short-version link; the map and total are on Profile (FB-053)", async () => {
    await finished(new Date().toISOString());
    const u = renderAt("/");
    const card = within(await u.findByLabelText("This week"));
    expect(await card.findByText(copy.weekProgress(1, 2))).toBeTruthy();
    expect(card.getByRole("link", { name: copy.shortOffer }).getAttribute("href")).toBe("/today?short=1");
    expect(u.queryByText(copy.totalSessions(1))).toBeNull();
    u.unmount();
    const p = renderAt("/profile");
    expect(await p.findByText(copy.totalSessions(1))).toBeTruthy();
    expect(p.getAllByRole("listitem", { name: /^Week of/ })).toHaveLength(12);
  });

  test("a session with no weighted set does not count", async () => {
    await finished(new Date().toISOString(), false);
    const u = renderAt("/");
    expect(await within(await u.findByLabelText("This week")).findByText(copy.weekProgress(0, 2))).toBeTruthy();
  });

  test("a reached reward shows on Home and can be claimed", async () => {
    await create("rewards", { profile_id: profile.id, milestone_type: "sessions", milestone_value: 1, text: "New gym shoes", shared: false, claimed_at: null });
    await finished(daysAgo(1));
    const u = renderAt("/");
    expect(await u.findByText("New gym shoes")).toBeTruthy();
    click(u.getByRole("button", { name: "Claimed" }));
    await waitFor(async () => expect((await list("rewards"))[0]!.claimed_at).not.toBeNull());
  });
});

describe("progress tab", () => {
  test("writes a private reward; a food reward gets a gentle line", async () => {
    const u = renderAt("/achievements");
    const input = await u.findByLabelText("4 complete weeks");
    type(input, "Martabak night");
    expect(u.getByText(copy.foodRewardNote)).toBeTruthy();
    click(u.getByRole("button", { name: "Save reward for 4 complete weeks" }));
    await waitFor(async () => expect((await list("rewards"))[0]).toMatchObject({ milestone_type: "weeks", milestone_value: 4, text: "Martabak night", shared: false }));
  });

  test("saved rewards are slim rows; one Edit button opens the fields", async () => {
    await create("rewards", { profile_id: profile.id, milestone_type: "weeks", milestone_value: 4, text: "New gym shoes", shared: false, claimed_at: null });
    const u = renderAt("/achievements");
    expect(await u.findByText("New gym shoes")).toBeTruthy();
    expect(u.queryByLabelText("4 complete weeks")).toBeNull();
    click(u.getByRole("button", { name: "Edit rewards" }));
    const input = (await u.findByLabelText("4 complete weeks")) as HTMLInputElement;
    expect(input.value).toBe("New gym shoes");
    type(input, "New watch");
    click(u.getByRole("button", { name: "Save reward for 4 complete weeks" }));
    await waitFor(async () => expect((await list("rewards"))[0]!.text).toBe("New watch"));
    click(u.getByRole("button", { name: "Done editing rewards" }));
    expect(await u.findByText("New watch")).toBeTruthy();
    expect(u.queryByLabelText("4 complete weeks")).toBeNull();
  });

  test("baseline answers are saved, then compared in words", async () => {
    await create("checkins", { profile_id: profile.id, date: "2026-12-01", answers: { child: 2, sleep: 3, back: 3, stairs: 2 }, photo_path: null });
    await create("checkins", { profile_id: profile.id, date: "2026-12-28", answers: { child: 2, sleep: 3, back: 2, stairs: 4 }, photo_path: null });
    const u = renderAt("/today");
    expect(await u.findByText(`${copy.baselineQuestions.stairs}: ${copy.easier}`)).toBeTruthy();
    expect(u.getByText(`${copy.baselineQuestions.back}: ${copy.harder}`)).toBeTruthy();
  });

  test("first visit asks the baseline questions; Start session saves them and opens the session", async () => {
    const u = renderAt("/today");
    const group = await u.findByRole("group", { name: copy.baselineQuestions.child });
    expect(group).toBeTruthy();
    expect(u.queryByRole("button", { name: "Save answers" })).toBeNull();
    // One question at a time: each answer moves on to the next.
    for (const label of Object.values(copy.baselineQuestions)) click((await u.findByRole("group", { name: label })).querySelectorAll("button")[3] as HTMLElement);
    expect(u.getByText(copy.baselineDone)).toBeTruthy();
    click(await u.findByRole("button", { name: "Start session" }));
    await waitFor(async () => expect((await list("checkins"))[0]!.answers).toEqual({ child: 4, sleep: 4, back: 4, stairs: 4 }));
    expect(await u.findByRole("heading", { name: "Warm-up, 5 minutes" })).toBeTruthy();
  });

  test("Start session without answering all four skips Everyday strength", async () => {
    const u = renderAt("/today");
    const group = await u.findByRole("group", { name: copy.baselineQuestions.child });
    click(group.querySelectorAll("button")[2] as HTMLElement);
    expect(u.getByText(copy.quickCheckPartial)).toBeTruthy();
    click(await u.findByRole("button", { name: "Start session" }));
    expect(await u.findByRole("heading", { name: "Warm-up, 5 minutes" })).toBeTruthy();
    expect(await list("checkins")).toHaveLength(0);
  });

  test("weight progress card and summary", async () => {
    await finished(daysAgo(3));
    const u = renderAt("/profile");
    expect(await u.findByRole("img", { name: /^Leg press, kg: .* 40$/ })).toBeTruthy();
    expect(u.getByText(copy.liftsOne)).toBeTruthy();
    expect(u.getByRole("link", { name: copy.liftsAll }).getAttribute("href")).toBe("/lifts");
    expect(u.getByLabelText("Summary").textContent).toContain("Sessions finished");
  });
});

describe("weight progress (FB-050)", () => {
  const set = (session: string, exercise_id: string, set_no: number, weight_kg: number | null, reps: number) =>
    create("set_logs", { profile_id: profile.id, session_id: session, exercise_id, pattern: null, set_no, weight_kg, reps, reps_in_reserve: null });

  test("lists every exercise, also one done without weight; an unfinished session isn't in yet", async () => {
    const s = await finished(daysAgo(3));
    await set(s.id, "glute_bridge", 1, null, 12);
    const open = await create("workout_sessions", { profile_id: profile.id, template: "B", variant: "full", started_at: daysAgo(0), finished_at: null, soreness: null, back_note: null });
    await set(open.id, "goblet_squat", 1, 8, 10);
    const u = renderAt("/lifts");
    const rows = within(await u.findByRole("list", { name: copy.liftsBack }));
    expect((await rows.findByRole("link", { name: /Leg press/ })).textContent).toContain("40 kg");
    expect(rows.getByRole("link", { name: /Glute bridge/ }).textContent).toContain("12 reps");
    expect(rows.queryByRole("link", { name: /Goblet/ })).toBeNull();
  });

  test("an exercise opens with its start, last and best, and every workout newest first", async () => {
    await finished(daysAgo(9));
    const s = await finished(daysAgo(2), false);
    await set(s.id, "leg_press", 1, 45, 10);
    await set(s.id, "leg_press", 2, 42.5, 12);
    await set(s.id, "leg_press", 3, 42.5, 11);
    const u = renderAt("/lifts?exercise=leg_press");
    expect(await u.findByRole("heading", { name: "Leg press" })).toBeTruthy();
    expect(u.getByText(copy.liftsStats.first).nextElementSibling!.textContent).toBe("40 kg");
    expect(u.getByText(copy.liftsStats.now).nextElementSibling!.textContent).toBe("45 kg");
    const items = within(u.getByRole("list", { name: copy.liftsHistory })).getAllByRole("listitem");
    expect(items.map((i) => i.textContent!.replaceAll("\u00a0", " "))).toEqual([expect.stringContaining("45 kg × 10 · 42.5 kg × 12, 11"), expect.stringContaining("40 kg × 10")]);
    // The chart starts on the latest day.
    expect(u.getByTestId("picked-day").textContent!.replaceAll("\u00a0", " ")).toContain("45 kg × 10");
  });

  test("nothing logged yet", async () => {
    const u = renderAt("/lifts");
    expect(await u.findByText(copy.liftsEmpty)).toBeTruthy();
  });
});

describe("settings", () => {
  test("share button is off by default and can be turned on", async () => {
    const u = renderAt("/settings");
    const toggle = (await u.findByRole("checkbox", { name: /Share button after a session/ })) as HTMLInputElement;
    expect(toggle.checked).toBe(false);
    click(toggle);
    await waitFor(async () => expect((await list("profiles"))[0]!.share_button).toBe(true));
  });
});

describe("Home calendar (FB-023)", () => {
  test("today with a finished session says so; the button below resumes or opens the brief", async () => {
    await finished(new Date().toISOString());
    const u = renderAt("/");
    await waitFor(() => expect(u.getByTestId("calendar-note").textContent).toBe(copy.calendarDone(1)));
    expect((await u.findByRole("link", { name: copy.doneToday })).getAttribute("href")).toBe("/today");
    expect(u.queryByRole("link", { name: copy.startToday })).toBeNull();
  });

  test("an unfinished session makes the button resume it", async () => {
    await create("workout_sessions", { profile_id: profile.id, template: "A", variant: "full", started_at: new Date().toISOString(), finished_at: null, soreness: null, back_note: null });
    const u = renderAt("/");
    expect((await u.findByRole("link", { name: copy.resumeToday })).getAttribute("href")).toBe("/session");
    expect(u.queryByRole("link", { name: copy.shortOffer })).toBeNull();
  });

  test("a day without a session has no mark", async () => {
    await finished(daysAgo(3));
    const u = renderAt("/");
    await u.findByRole("link", { name: copy.startToday });
    expect(u.getByTestId("calendar-note").textContent).toBe(copy.calendarToday);
  });
});

describe("Today's session page holds the plan, the quick check and the brief (FB-023)", () => {
  test("order: the safety quick check, then the brief, then the optional Everyday strength; one fixed Start session button", async () => {
    const u = renderAt("/today");
    const brief = await u.findByTestId("brief-title");
    const check = await u.findByLabelText("Quick check");
    const everyday = await u.findByLabelText("Everyday strength");
    expect(check.compareDocumentPosition(brief) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(brief.compareDocumentPosition(everyday) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(u.getAllByRole("button", { name: "Start session" })).toHaveLength(1);
    expect(u.getByRole("button", { name: "Start session" }).parentElement!.className).toContain("fixed");
  });

  test("Everyday strength and the quick check are on /today; the week plan is on Home", async () => {
    const today = renderAt("/today");
    expect(await today.findByLabelText("Everyday strength")).toBeTruthy();
    expect(await today.findByRole("heading", { name: "Quick check first" })).toBeTruthy();
    expect(today.queryByLabelText("Workout days")).toBeNull();
    today.unmount();
    const home = renderAt("/");
    await home.findByRole("link", { name: copy.startFirst });
    expect(within(home.getByLabelText("Calendar")).getByLabelText("Workout days")).toBeTruthy();
    const start = within(home.getByLabelText("This week"));
    expect(start.getByText(copy.weekProgress(0, 2))).toBeTruthy();
    expect(start.getByRole("link", { name: copy.shortOffer })).toBeTruthy();
    expect(home.queryByLabelText("Everyday strength")).toBeNull();
  });
});
