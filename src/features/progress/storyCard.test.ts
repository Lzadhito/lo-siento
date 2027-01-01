import { describe, expect, test } from "vitest";
import type { Training } from "../session/history";
import { sessionCard } from "./shareData";

const session = (id: string, at: string) => ({ id, profile_id: "p", template: "A", variant: "full", started_at: `${at}T01:00:00Z`, finished_at: `${at}T01:40:00Z` });
const set = (session_id: string, exercise_id: string, at: string) => ({ session_id, exercise_id, weight_kg: 20, reps: 10, pattern: null, created_at: `${at}T01:30:00Z` });

describe("sessionCard (FB-096)", () => {
  const t = {
    sessions: [session("old", "2026-12-20"), session("mon", "2026-12-28"), session("wed", "2026-12-30")],
    sets: [set("old", "leg_press", "2026-12-20"), set("mon", "leg_press", "2026-12-28"), set("wed", "leg_press", "2026-12-30"), set("wed", "leg_press", "2026-12-30")],
    classes: [],
    walks: [],
    pains: [],
  } as unknown as Training;

  test("this session's numbers, inside this week", () => {
    const c = sessionCard(t, "wed", 3)!;
    expect(c.when).toBe("Session A · 30 Dec 2026");
    expect(c.big).toBe("#3");
    expect(c.squareNote).toBe("2 of 3 this week");
    expect(c.squares.on).toEqual([true, false, true, false, false, false, false]);
    expect(c.stats).toEqual([
      { value: "40 min", label: "moving" },
      { value: "1", label: "exercise" },
      { value: "400", label: "kg lifted" },
    ]);
  });

  test("no such session, no card", () => expect(sessionCard(t, "nope", 3)).toBeNull());
});
