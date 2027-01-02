import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { dayBefore, doneAt, type BodyPart } from "../../domain/classes/classes";
import { buildToday } from "../session/plan";
import { readTraining } from "../session/history";
import { readAchievements } from "../achievements/data";
import { readProgress } from "../progress/data";
import { saveClass } from "./actions";
import * as copy from "./copy";
import { isPicked } from "../../test-packages";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
/** Queries the whole page, because the class sheet opens in a Portal outside the app container. */
const renderAt = (path: string) => {
  render(() => <App Router={createAppRouter(memoryHistory(path))} />);
  return within(document.body);
};
type U = ReturnType<typeof renderAt>;
const click = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};
const classes = () => list("class_logs");
const saveButton = (u: U) => u.getByRole("button", { name: "Save" }) as HTMLButtonElement;
let profile: Profile;

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  localStorage.clear();
  profile = await create("profiles", base);
});

const log = (parts: BodyPart[], ago: number, type = "spin") =>
  saveClass(profile, { class_type: type, custom_name: null, body_parts: parts, duration_min: 45, effort: "solid", done_on: dayBefore(new Date(), ago) });

async function gym(at: string, template: "A" | "B" = "A") {
  const s = await create("workout_sessions", { profile_id: profile.id, template, variant: "full", started_at: at, finished_at: at, soreness: 2, back_note: null });
  await create("set_logs", { profile_id: profile.id, session_id: s.id, exercise_id: "leg_press", pattern: "squat", set_no: 1, weight_kg: 40, reps: 10, reps_in_reserve: 2 });
}

describe("logging a class", () => {
  test("Muay Thai from Today: a few taps, then Home counts it", async () => {
    const u = renderAt("/today");
    click(await u.findByRole("radio", { name: "Muay Thai" }));
    expect(saveButton(u).disabled).toBe(true);
    expect((u.getByRole("checkbox", { name: "Full body" }) as HTMLInputElement).checked).toBe(true);
    click(u.getByRole("radio", { name: "Hard" }));
    click(saveButton(u));
    expect(await within(await u.findByLabelText("This week")).findByText("1 of 3 days this week")).toBeTruthy();
    expect(u.getByText(copy.logged)).toBeTruthy();
    await waitFor(() => expect(u.getByTestId("calendar-note").textContent).toBe("Activity done ✓"));
    expect((await classes())[0]).toMatchObject({ class_type: "muay_thai", custom_name: null, body_parts: ["full"], duration_min: 60, effort: "hard", done_on: dayBefore(new Date(), 0) });
    expect(await db.outbox.where("table").equals("class_logs").count()).toBe(1);
  });

  test("Today opens on Workout; a sport swaps it for its own form, and back keeps the quick check (FB-056)", async () => {
    const u = renderAt("/today");
    const row = within(await u.findByRole("radiogroup", { name: "What are you doing today?" }));
    expect((row.getAllByRole("radio") as HTMLInputElement[]).map((r) => r.checked).indexOf(true)).toBe(0);
    expect(row.getAllByRole("radio").slice(0, 5).map((r) => r.getAttribute("aria-label"))).toEqual(["Workout", "Walk", "Padel", "Tennis", "Badminton"]);
    click(u.getByLabelText("Knee hurts"));
    click(row.getByRole("radio", { name: "Padel" }));
    expect(u.queryByRole("button", { name: "Start session" })).toBeNull();
    expect(u.queryByLabelText("Quick check")).toBeNull();
    click(row.getByRole("radio", { name: "Workout" }));
    expect((u.getByLabelText("Knee hurts") as HTMLInputElement).checked).toBe(true);
    click(row.getByRole("radio", { name: "Padel" }));
    click(u.getByRole("radio", { name: "90" }));
    click(u.getByRole("radio", { name: "Solid" }));
    click(saveButton(u));
    expect(await within(await u.findByLabelText("This week")).findByText("1 of 3 days this week")).toBeTruthy();
    expect((await classes())[0]).toMatchObject({ class_type: "padel", body_parts: ["full"], duration_min: 90, effort: "solid", done_on: dayBefore(new Date(), 0) });
  });

  test("an unfinished gym session hides the picker", async () => {
    await create("workout_sessions", { profile_id: profile.id, template: "A", variant: "full", started_at: new Date().toISOString(), finished_at: null, soreness: null, back_note: null });
    const u = renderAt("/today");
    await u.findByTestId("brief-title");
    expect(u.queryByTestId("activity-picker")).toBeNull();
  });

  test("Other keeps the name used last time", async () => {
    await saveClass(profile, { class_type: "other", custom_name: "Capoeira", body_parts: ["legs"], duration_min: 60, effort: "easy", done_on: dayBefore(new Date(), 1) });
    const u = renderAt("/today");
    click(await u.findByRole("radio", { name: "Other" }));
    expect((u.getByLabelText(copy.nameLabel) as HTMLInputElement).value).toBe("Capoeira");
  });
});

describe("what a class counts for", () => {
  test("the week and session totals, not short sessions; A/B and sets stay the same", async () => {
    const now = new Date();
    await gym(new Date(now.getTime() - 60_000).toISOString());
    const input = async () => ({ profile, training: await readTraining(profile.id), now: now.toISOString(), lowEnergy: false, knee: "none" as const });
    const before = buildToday(await input());
    await log(["legs"], 0);
    const after = buildToday(await input());
    expect(after.template).toBe("B");
    expect(after).toEqual(before);

    const p = await readProgress(profile, now);
    expect(p.sessions).toBe(2);
    expect(p.weeks.at(-1)!.count).toBe(2);
    const { all } = await readAchievements(profile, now);
    expect(all.find((x) => x.id === "sessions-5")!.have).toBe(2);
    expect(all.find((x) => x.id === "short-session")!.have).toBe(0);
  });
});

describe("the suggestion on Today", () => {
  test("a legs class yesterday suggests Upper body, picked only when tapped", async () => {
    await log(["legs"], 1);
    const u = renderAt("/today");
    const tip = await u.findByTestId("class-tip");
    expect(tip.textContent).toContain("Spin worked your legs yesterday. Upper body is a good pick today.");
    expect(isPicked("Full body")).toBe(true);
    click(within(tip).getByRole("button", { name: "Use it" }));
    expect(u.getByTestId("brief-title").textContent).toBe("Upper body");
  });

  test("a full body class suggests the 30-minute version and keeps the quick check", async () => {
    await log(["full"], 0, "muay_thai");
    const u = renderAt("/today");
    const tip = await u.findByTestId("class-tip");
    expect(tip.textContent).toContain("The 30-minute version");
    click(u.getByLabelText("Knee hurts"));
    click(within(tip).getByRole("button", { name: "Use it" }));
    expect(await u.findByText("Short session")).toBeTruthy();
    expect((u.getByLabelText("Knee hurts") as HTMLInputElement).checked).toBe(true);
  });

  test("nothing that today's quick check rules out", async () => {
    await log(["legs"], 1);
    const u = renderAt("/today");
    await u.findByTestId("class-tip");
    click(u.getByLabelText("Hand or wrist hurts"));
    expect(u.queryByTestId("class-tip")).toBeNull();
  });

  test("gone after a gym session", async () => {
    await log(["legs"], 1);
    await gym(new Date().toISOString());
    const u = renderAt("/today");
    await u.findByTestId("brief-title");
    expect(u.queryByTestId("class-tip")).toBeNull();
  });
});

describe("on the Home calendar", () => {
  test("edit moves it to yesterday; delete needs a second tap", async () => {
    await log(["legs"], 0);
    const u = renderAt("/");
    click(await u.findByRole("button", { name: "Edit Spin" }));
    click(u.getByRole("radio", { name: "Yesterday" }));
    click(saveButton(u));
    const yesterday = dayBefore(new Date(), 1);
    await waitFor(async () => expect((await classes())[0]!.done_on).toBe(yesterday));
    await waitFor(() => expect(u.queryByRole("button", { name: "Edit Spin" })).toBeNull());
    const calendar = u.getByLabelText("Calendar").querySelector("calendar-date") as HTMLElement & { value: string };
    calendar.value = yesterday;
    fireEvent(calendar, new Event("change"));
    flush();
    click(await u.findByRole("button", { name: "Delete Spin" }));
    expect(await classes()).toHaveLength(1);
    click(u.getByRole("button", { name: `${copy.removeConfirm} Spin` }));
    await waitFor(async () => expect(await classes()).toHaveLength(0));
  });

  test("editing on the same day keeps its time; a new day moves it", async () => {
    const c = await log(["legs"], 0);
    const later = new Date(Date.now() + 1000);
    const { id: _i, profile_id: _p, created_at: _c, updated_at: _u, deleted_at: _d, note: _n, done_at: _a, ...entry } = c;
    expect((await saveClass(profile, { ...entry, effort: "easy" }, c, later)).done_at).toBe(c.done_at);
    const y = dayBefore(later, 1);
    expect((await saveClass(profile, { ...entry, done_on: y }, c, later)).done_at).toBe(doneAt(y, later));
  });
});
