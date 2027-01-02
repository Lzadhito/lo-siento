import { describe, expect, test } from "vitest";
import { dayStreak } from "../../domain/consistency/consistency";
import type { Training } from "../session/history";
import { storyOf } from "./storyData";

const at = (day: string) => `${day}T01:00:00Z`;

describe("dayStreak (FB-096)", () => {
  // Mon to Thu, then Mon, Wed, Sat, Sun (Dito's example).
  const two = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-28", "2026-12-30", "2027-01-02", "2027-01-03"].map(at);

  test("two full weeks are 8 days, and rest days don't break it", () => expect(dayStreak(two, 4, at("2027-01-03"))).toBe(8));
  test("this week counts as it happens", () => expect(dayStreak(two.slice(0, 5), 4, at("2026-12-28"))).toBe(5));
  test("after a week below the goal it starts again", () => expect(dayStreak([...two.slice(0, 3), at("2026-12-28")], 4, at("2026-12-28"))).toBe(1));
  test("two workouts on a day are one day", () => expect(dayStreak([at("2027-01-01"), at("2027-01-01")], 4, at("2027-01-01"))).toBe(1));
});

const session = (id: string, day: string) => ({ id, profile_id: "p", template: "A", variant: "full", started_at: `${day}T01:00:00Z`, finished_at: `${day}T01:40:00Z` });
const set = (session_id: string, day: string, weight_kg: number) => ({ session_id, exercise_id: "leg_press", weight_kg, reps: 10, pattern: "squat", created_at: `${day}T01:30:00Z` });
const training = (kg: number) =>
  ({
    sessions: [session("mon", "2026-12-28"), session("wed", "2026-12-30")],
    sets: [set("mon", "2026-12-28", 40), set("mon", "2026-12-28", 40), set("wed", "2026-12-30", kg), set("wed", "2026-12-30", kg)],
    classes: [],
    walks: [],
    pains: [],
  }) as unknown as Training;

describe("storyOf", () => {
  test("a muscle that got stronger shows its kg, once", () => {
    const s = storyOf(training(60), "wed", 3)!;
    expect(s.wins).toEqual([{ big: "60", small: "kg", title: "Legs", line: "stronger" }, expect.objectContaining({ title: "Going up" })]);
    expect(s.streak).toBe(2);
    expect(s.weeks[1]).toEqual([true, false, true, false, false, false, false]);
    expect(s.stats).toBe("40 min · 1 move · 2 sets");
  });

  test("nothing new, no medals", () => expect(storyOf(training(40), "wed", 3)!.wins).toEqual([]));

  test("the first workout is a badge, as things stood then", () => {
    expect(storyOf(training(60), "mon", 3)!.wins).toEqual([{ big: "1", small: "done", title: "First workout", line: "new badge" }]);
  });

  test("no such session", () => expect(storyOf(training(40), "nope", 3)).toBeNull());
});
