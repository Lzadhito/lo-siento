import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, buildEvents, foodEvents, fresh, loadUpTimes, rewardMilestone, statuses, unlocked, type Events } from "./achievements";

const none: Events = { sessions: [], shortSessions: [], completeWeeks: [], loadUps: [], foodDays: [], fullFoodWeeks: [] };
const byId = (all: ReturnType<typeof statuses>, id: string) => all.find((s) => s.id === id)!;

describe("statuses", () => {
  it("nothing unlocked with no history", () => {
    expect(unlocked(statuses(none))).toEqual([]);
  });

  it("unlocks at the nth event and dates it by that event", () => {
    const sessions = ["2026-12-01T10:00:00Z", "2026-12-03T10:00:00Z", "2026-12-05T10:00:00Z", "2026-12-08T10:00:00Z", "2026-12-10T10:00:00Z"];
    const all = statuses({ ...none, sessions });
    expect(byId(all, "first-session").unlockedAt).toBe(sessions[0]);
    expect(byId(all, "sessions-5").unlockedAt).toBe(sessions[4]);
    expect(byId(all, "sessions-10")).toMatchObject({ unlockedAt: null, have: 5, n: 10 });
  });

  it("caps progress at the target", () => {
    const sessions = Array.from({ length: 12 }, (_, i) => `2026-11-${String(i + 1).padStart(2, "0")}T10:00:00Z`);
    expect(byId(statuses({ ...none, sessions }), "sessions-10").have).toBe(10);
  });

  it("complete weeks don't need to be in a row", () => {
    const all = statuses({ ...none, completeWeeks: ["2026-10-05", "2026-10-19", "2026-11-09", "2026-12-07"] });
    expect(byId(all, "weeks-4").unlockedAt).toBe("2026-12-07");
  });

  it("has no streak or missing-based achievement (rule 3)", () => {
    for (const x of ACHIEVEMENTS) expect(`${x.title} ${x.how}`).not.toMatch(/streak|in a row|miss|fail|daily/i);
  });

  it("ids are unique", () => {
    expect(new Set(ACHIEVEMENTS.map((x) => x.id)).size).toBe(ACHIEVEMENTS.length);
  });
});

describe("fresh", () => {
  it("lists unlocked ones not seen yet, oldest first", () => {
    const all = statuses({ ...none, sessions: ["2026-12-01T10:00:00Z"], foodDays: ["2026-11-20"] });
    expect(fresh(all, new Set()).map((s) => s.id)).toEqual(["food-first", "first-session"]);
    expect(fresh(all, new Set(["food-first"])).map((s) => s.id)).toEqual(["first-session"]);
  });
});

describe("loadUpTimes", () => {
  const s = (id: string, day: number) => ({ id, finished_at: `2026-12-${String(day).padStart(2, "0")}T10:00:00Z`, variant: "full" as const });
  it("counts each exercise once, at its first increase", () => {
    const sessions = [s("a", 1), s("b", 3), s("c", 5)];
    const sets = [
      { session_id: "a", exercise_id: "row", weight_kg: 20 },
      { session_id: "b", exercise_id: "row", weight_kg: 22.5 },
      { session_id: "c", exercise_id: "row", weight_kg: 25 },
      { session_id: "a", exercise_id: "press", weight_kg: 10 },
      { session_id: "c", exercise_id: "press", weight_kg: 12 },
    ];
    expect(loadUpTimes(sessions, sets)).toEqual(["2026-12-03T10:00:00Z", "2026-12-05T10:00:00Z"]);
  });

  it("ignores the first session, same load, drops and bodyweight", () => {
    const sessions = [s("a", 1), s("b", 3), s("c", 5)];
    const sets = [
      { session_id: "a", exercise_id: "row", weight_kg: 20 },
      { session_id: "b", exercise_id: "row", weight_kg: 17.5 },
      { session_id: "c", exercise_id: "row", weight_kg: 17.5 },
      { session_id: "a", exercise_id: "plank", weight_kg: 0 },
      { session_id: "b", exercise_id: "plank", weight_kg: 0 },
    ];
    expect(loadUpTimes(sessions, sets)).toEqual([]);
  });
});

describe("foodEvents", () => {
  it("counts Jakarta days and full weeks", () => {
    // Mon 7 Dec to Sun 13 Dec 2026, one log a day at 19:00 Jakarta (12:00Z).
    const week = Array.from({ length: 7 }, (_, i) => `2026-12-${String(7 + i).padStart(2, "0")}T12:00:00Z`);
    const r = foodEvents([...week, week[0]!, "2026-12-14T12:00:00Z"]);
    expect(r.foodDays).toHaveLength(8);
    expect(r.fullFoodWeeks).toEqual(["2026-12-07"]);
  });

  it("uses the Jakarta day, not UTC", () => {
    // 23:30Z on 6 Dec is 06:30 on 7 Dec in Jakarta.
    expect(foodEvents(["2026-12-06T23:30:00Z"]).foodDays).toEqual(["2026-12-07"]);
  });
});

describe("buildEvents", () => {
  it("splits short sessions out", () => {
    const e = buildEvents({
      sessions: [
        { id: "b", finished_at: "2026-12-03T10:00:00Z", variant: "short" },
        { id: "a", finished_at: "2026-12-01T10:00:00Z", variant: "full" },
      ],
      sets: [],
      completeWeeks: [],
      foodEatenAt: [],
    });
    expect(e.sessions).toEqual(["2026-12-01T10:00:00Z", "2026-12-03T10:00:00Z"]);
    expect(e.shortSessions).toEqual(["2026-12-03T10:00:00Z"]);
  });
});

describe("rewardMilestone", () => {
  it("maps week and session achievements to F22 milestones", () => {
    expect(rewardMilestone(ACHIEVEMENTS.find((x) => x.id === "weeks-4")!)).toEqual({ type: "weeks", value: 4 });
    expect(rewardMilestone(ACHIEVEMENTS.find((x) => x.id === "sessions-10")!)).toEqual({ type: "sessions", value: 10 });
    expect(rewardMilestone(ACHIEVEMENTS.find((x) => x.id === "food-first")!)).toBeNull();
  });

  it("classes count as sessions only", () => {
    const e = buildEvents({
      sessions: [{ id: "a", finished_at: "2026-12-03T10:00:00Z", variant: "full" }],
      classTimes: ["2026-12-01T10:00:00Z"],
      sets: [],
      completeWeeks: [],
      foodEatenAt: [],
    });
    expect(e.sessions).toEqual(["2026-12-01T10:00:00Z", "2026-12-03T10:00:00Z"]);
    expect(e.shortSessions).toEqual([]);
    expect(e.loadUps).toEqual([]);
  });
});
