import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { dayBefore } from "../../domain/classes/classes";
import { readProgress } from "../progress/data";
import { readAchievements } from "../achievements/data";
import { buildToday } from "../session/plan";
import { catchUpAt, readTraining } from "../session/history";
import { questOf } from "../quest/data";
import { markStepsSeen, readStepsSeen } from "../quest/seen";
import { saveClass } from "../classes/actions";
import { saveWalk } from "./actions";
import * as copy from "./copy";
import * as questCopy from "../quest/copy";
import { readTimer, saveTimer } from "./timer";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "F" as const, birth_year: 1990, height_cm: 160, weight_kg: 60,
  activity_factor: 1.375, sessions_per_week: 2, tier: "tier_2", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const renderAt = (path: string) => {
  render(() => <App Router={createAppRouter(memoryHistory(path))} />);
  return within(document.body);
};
const click = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};
let profile: Profile;

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  localStorage.clear();
  profile = await create("profiles", base);
});

const now = new Date();
const walk = (ago: number, minutes = 15, effort: "easy" | "solid" | "hard" = "solid") => saveWalk(profile, { move: "walk", minutes, effort, day: dayBefore(now, ago) });
const moment = (u: ReturnType<typeof renderAt>) => u.findByRole("dialog", { name: "Reward moment" });

describe("a walk counts", () => {
  test("two short walks in a day are one workout, for the week, the total and achievements", async () => {
    expect(await walk(0, 10)).toBe(copy.saved(10));
    expect((await readProgress(profile, now)).sessions).toBe(0);
    expect(await walk(0, 10)).toBe(copy.savedPlain);
    const p = await readProgress(profile, now);
    expect([p.sessions, p.weeks.at(-1)!.count, p.steps]).toEqual([1, 1, 1]);
    expect((await readAchievements(profile, now)).all.find((x) => x.id === "sessions-5")!.have).toBe(1);
  });

  test("not on top of a class the same day", async () => {
    await saveClass(profile, { class_type: "yoga", custom_name: null, body_parts: ["core"], duration_min: 60, effort: "easy", done_on: dayBefore(now, 0) });
    expect(await walk(0, 10)).toBe(copy.savedPlain);
    expect((await readProgress(profile, now)).sessions).toBe(1);
  });

  test("never changes the gym plan or a legs suggestion", async () => {
    const plan = async () => buildToday({ profile, training: await readTraining(profile.id), now: now.toISOString(), lowEnergy: false, knee: "none" });
    const before = await plan();
    await walk(1, 30);
    expect(await plan()).toEqual(before);
    expect(catchUpAt(await readTraining(profile.id), 7, now.toISOString())).toBeNull();
    const u = renderAt("/today");
    await u.findByTestId("brief-title");
    expect(u.queryByTestId("class-tip")).toBeNull();
  });
});

describe("the walk screen", () => {
  test("log one already done: saved privately on the phone, then the moment with step 1", async () => {
    markStepsSeen(profile.id, 0);
    const u = renderAt("/walk");
    click(await u.findByRole("button", { name: copy.already }));
    click(within(u.getByRole("dialog", { name: copy.logTitle })).getByRole("radio", { name: "20" }));
    click(u.getByRole("button", { name: copy.save }));
    const dialog = await moment(u);
    expect(dialog.textContent).toContain(questCopy.momentTitle(1));
    expect(dialog.textContent).toContain("Your first1 workout");
    expect((await list("class_logs"))[0]).toMatchObject({ class_type: "walk", duration_min: 20, effort: "solid", done_on: dayBefore(new Date(), 0) });
    expect(await db.outbox.where("table").equals("class_logs").count()).toBe(1);
    await waitFor(() => expect(u.getByTestId("calendar-note").textContent).toBe("Walk done ✓"));
  });

  test("Bike in the activity picker is a bike ride, also when logged afterwards", async () => {
    const u = renderAt("/today");
    click(await u.findByRole("radio", { name: "Bike" }));
    click(u.getByRole("button", { name: copy.already }));
    expect((within(u.getByRole("dialog", { name: copy.logTitle })).getByRole("radio", { name: "Bike" }) as HTMLInputElement).checked).toBe(true);
    click(u.getByRole("button", { name: "Close" }));
    click(u.getByRole("button", { name: copy.start }));
    expect(readTimer(profile.id)?.move).toBe("bike");
  });

  test("a running timer survives a reload; after 15 minutes it says it counts", async () => {
    saveTimer(profile.id, { startedAt: new Date(Date.now() - 16 * 60_000).toISOString(), plan: 20, move: "bike" });
    const u = renderAt("/walk");
    expect(await u.findByText(copy.counts)).toBeTruthy();
    expect(u.getByRole("status").textContent).toBe("Cool down");
    click(u.getByRole("button", { name: copy.finish }));
    expect((u.getByLabelText("Minutes") as HTMLInputElement).value).toBe("16");
    click(u.getByRole("radio", { name: "Tough" }));
    click(u.getByRole("button", { name: copy.save }));
    await waitFor(async () => expect((await list("class_logs"))[0]).toMatchObject({ class_type: "bike", duration_min: 16, effort: "hard" }));
  });

  test("stopping early saves nothing and offers to keep going", async () => {
    const u = renderAt("/walk");
    click(await u.findByRole("button", { name: copy.start }));
    click(u.getByRole("button", { name: copy.finish }));
    expect(u.getByText(copy.early)).toBeTruthy();
    click(u.getByRole("button", { name: copy.leave }));
    expect(await u.findByRole("button", { name: copy.start })).toBeTruthy();
    expect(await list("class_logs")).toHaveLength(0);
  });

  test("Home has one start button; it goes back to a running walk, which can be left with two taps (FB-056)", async () => {
    saveTimer(profile.id, { startedAt: new Date(Date.now() - 30 * 60_000).toISOString(), plan: 20, move: "walk" });
    const u = renderAt("/");
    click(await u.findByRole("link", { name: copy.resume }));
    click(await u.findByRole("button", { name: copy.leave }));
    expect(readTimer(profile.id)).not.toBeNull();
    click(u.getByRole("button", { name: copy.leaveConfirm }));
    expect(readTimer(profile.id)).toBeNull();
    expect(await u.findByTestId("activity-picker")).toBeTruthy();
    expect(await list("class_logs")).toHaveLength(0);
  });

  test("the calendar's Edit opens the walk, not the class sheet", async () => {
    await walk(0, 15);
    const u = renderAt("/");
    click(await u.findByRole("button", { name: "Edit Walk" }));
    const sheet = u.getByRole("dialog", { name: copy.editTitle });
    click(within(sheet).getByRole("radio", { name: "25" }));
    click(within(sheet).getByRole("button", { name: copy.save }));
    await waitFor(async () => expect((await list("class_logs"))[0]!.duration_min).toBe(25));
  });
});

test("a gym session with only cardio can be saved as a walk", async () => {
  markStepsSeen(profile.id, 0);
  await create("workout_sessions", { profile_id: profile.id, template: "A", variant: "full", started_at: now.toISOString(), finished_at: null, soreness: null, back_note: null });
  const u = renderAt("/session");
  click(await u.findByRole("button", { name: copy.saveCardio }));
  click(u.getByRole("button", { name: copy.save }));
  expect((await moment(u)).textContent).toContain(questCopy.momentTitle(1));
  expect((await readProgress(profile, now)).sessions).toBe(1);
  expect((await list("workout_sessions"))).toHaveLength(0);
});

describe("the path", () => {
  test("history from before fills it quietly", async () => {
    for (const d of [6, 4, 2]) await walk(d);
    const u = renderAt("/");
    expect((await u.findByTestId("path-next")).textContent).toBe(questCopy.toStop(3));
    await waitFor(() => expect(readStepsSeen(profile.id)).toBe(3));
    expect(u.queryByRole("dialog", { name: "Reward moment" })).toBeNull();
  });

  test("step 3 brings the person's own reward, claimed in the same moment", async () => {
    await create("rewards", { profile_id: profile.id, milestone_type: "steps", milestone_value: 3, text: "foot massage", shared: false, claimed_at: null });
    for (const d of [3, 1]) await walk(d);
    markStepsSeen(profile.id, 2);
    const u = renderAt("/");
    expect((await u.findByTestId("path-next")).textContent).toBe("1 more to: foot massage");
    await walk(0);
    const dialog = await moment(u);
    expect(dialog.textContent).toContain("Step 3!");
    expect(dialog.textContent).toContain("foot massage");
    click(within(dialog).getByRole("button", { name: "Claimed" }));
    await waitFor(async () => expect((await list("rewards"))[0]!.claimed_at).not.toBeNull());
    click(within(dialog).getByRole("button", { name: "Nice!" }));
    await waitFor(() => expect(u.queryByRole("dialog", { name: "Reward moment" })).toBeNull());
  });

  test("coming back is a double step, with no word about the days away", async () => {
    await walk(8);
    markStepsSeen(profile.id, 1);
    await walk(0);
    const u = renderAt("/");
    const text = (await moment(u)).textContent!;
    expect(text).toContain("Step 3!");
    expect(text).toContain(questCopy.welcomeBack);
    expect(text).not.toMatch(/\bdays? (away|off|since|ago)\b|away|missed/i);
  });

  test("a new level is the win", async () => {
    for (const d of [4, 2, 0]) await walk(d);
    expect(questOf(await readTraining(profile.id), now).win).toEqual({ kind: "level", level: 2, minutes: 20 });
  });

  test("after level 4, light strength is offered once; Not now keeps it away", async () => {
    for (let d = 24; d >= 0; d -= 2) await walk(d, 30);
    const u = renderAt("/");
    expect(await u.findByText(questCopy.strengthOffer)).toBeTruthy();
    click(u.getByRole("button", { name: questCopy.strengthLater }));
    expect(u.queryByText(questCopy.strengthOffer)).toBeNull();
  });
});

test("copy never judges, never counts days in a row and never mentions calories", () => {
  const strings = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);
  const said = [
    ...[copy, questCopy].flatMap((c) => Object.values(c).flatMap(strings)),
    copy.saved(10), questCopy.toStop(1), questCopy.toReward(1, "x"), questCopy.pathsDone(2),
    ...[{ kind: "week", count: 2 }, { kind: "total", count: 2 }, { kind: "minutes", minutes: 30 }].flatMap((w) => strings(questCopy.win(w as never))),
    questCopy.toCrown(2),
  ];
  for (const s of said) expect(s, s).not.toMatch(/\b(fail|failed|missed|lazy|behind|lost|in a row|streak|calories|kcal|burn)/i);
});
