import { describe, expect, test } from "vitest";
import { feedLine, finishedWhat, fromMove, shapeFeed, whenLabel, type FeedItem } from "./feed";

describe("feed", () => {
  const now = new Date("2026-12-20T12:00:00Z");
  const item = (over: Partial<FeedItem>): FeedItem => ({
    session_id: "s", user_id: "f", display_name: "Friend", template: "A", variant: "full", finished_at: "2026-12-20T10:00:00Z", exercises: 5, sets: 15, ...over,
  });

  test("newest first, 14 days, friends only", () => {
    const out = shapeFeed(
      [item({ session_id: "old", finished_at: "2026-12-01T10:00:00Z" }), item({ session_id: "a", finished_at: "2026-12-19T10:00:00Z" }), item({ session_id: "b" }), item({ session_id: "gone", user_id: "x" })],
      new Set(["f"]),
      now,
    );
    expect(out.map((i) => i.session_id)).toEqual(["b", "a"]);
  });

  test("labels: soft time, counts without weights", () => {
    expect(whenLabel("2026-12-20T11:30:00Z", now)).toBe("just now");
    expect(whenLabel("2026-12-20T09:00:00Z", now)).toBe("3 h ago");
    expect(whenLabel("2026-12-19T10:00:00Z", now)).toBe("yesterday");
    expect(whenLabel("2026-12-17T12:00:00Z", now)).toBe("3 days ago");
    expect(feedLine(item({ variant: "short", exercises: 1, sets: 3 }))).toBe("Session A (30 min) · 1 exercise · 3 sets");
    expect(feedLine(item({}))).not.toMatch(/kg/);
  });

  test("a class or walk shows only its kind", () => {
    const walk = fromMove({ session_id: "w", user_id: "f", display_name: "Friend", finished_at: "2026-12-20T10:00:00Z", kind: "walk" });
    expect(feedLine(walk)).toBe("Walk");
    expect([finishedWhat(walk), finishedWhat({ kind: "class" }), finishedWhat({})]).toEqual(["a walk", "an activity", "a workout"]);
    expect(shapeFeed([walk], new Set(["f"]), now)).toEqual([walk]);
  });
});
