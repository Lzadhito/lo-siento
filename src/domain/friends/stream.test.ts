import { describe, expect, test } from "vitest";
import type { Ask } from "./ask";
import type { FeedItem } from "./feed";
import { feedEntries, MAX_QUIET, quietFriends } from "./stream";

const now = new Date("2026-12-20T05:00:00Z"); // noon in Jakarta
const item = (session_id: string, user_id: string, finished_at: string): FeedItem => ({ session_id, user_id, display_name: user_id, template: "A", variant: "full", finished_at, exercises: 4, sets: 12 });
const friend = (user_id: string, quiet_since: string | null = null, status = "active") => ({ user_id, status, quiet_since });
const poke = (to_user: string, day: string, over: Partial<Ask> = {}): Ask => ({ id: `${to_user}-${day}`, from_user: "me", to_user, day, kind: "poke", created_at: `${day}T01:00:00Z`, ...over });

describe("quiet friends (FB-083)", () => {
  test("counts Jakarta days and only takes active friends the server named", () => {
    expect(quietFriends([friend("bo", "2026-12-15"), friend("cy"), friend("di", "2026-12-10", "pending")], [], [], "me", now)).toEqual([{ kind: "quiet", user: "bo", days: 5 }]);
    // 00:30 on 21 Dec in Jakarta, still 20 Dec in UTC
    expect(quietFriends([friend("bo", "2026-12-15")], [], [], "me", new Date("2026-12-20T17:30:00Z"))[0]!.days).toBe(6);
  });

  test("a newer workout on this phone wins over an older answer from the server", () => {
    expect(quietFriends([friend("bo", "2026-12-15")], [item("s", "bo", "2026-12-19T02:00:00Z")], [], "me", now)).toEqual([]);
  });

  test("poked today stays with the tap; poked yesterday or the day before is left alone; after that it is back", () => {
    const ids = (day: string, over: Partial<Ask> = {}) => quietFriends([friend("bo", "2026-12-12")], [], [poke("bo", day, over)], "me", now).map((q) => !!q.sent);
    expect(ids("2026-12-20")).toEqual([true]);
    expect(ids("2026-12-19")).toEqual([]);
    expect(ids("2026-12-18")).toEqual([]);
    expect(ids("2026-12-17")).toEqual([false]);
    expect(ids("2026-12-19", { from_user: "cy" })).toEqual([false]); // someone else's poke
    expect(ids("2026-12-19", { kind: "walk" })).toEqual([false]); // a question isn't a poke
  });

  test("never a long list", () => {
    const many = ["a", "b", "c", "d", "e"].map((u, i) => friend(u, `2026-12-1${i}`));
    expect(quietFriends(many, [], [], "me", now)).toHaveLength(MAX_QUIET);
  });
});

describe("feed order (FB-083)", () => {
  const show = (e: ReturnType<typeof feedEntries>) => e.map((x) => (x.kind === "workout" ? x.item.session_id : x.kind === "quiet" ? `quiet ${x.user}` : `both ${x.users.join("+")}`));

  test("newest first, a shared day above its workouts, quiet friends after the first card", () => {
    const entries = feedEntries(
      {
        friends: [friend("bo"), friend("cy"), friend("di", "2026-12-14")],
        feed: [item("old", "bo", "2026-12-17T02:00:00Z"), item("yesterday", "cy", "2026-12-19T02:00:00Z"), item("today", "bo", "2026-12-20T02:00:00Z")],
        together: [{ day: "2026-12-19", user_id: "cy", display_name: "Cy" }, { day: "2026-12-19", user_id: "gone", display_name: "Gone" }],
        asks: [],
        me: "me",
      },
      now,
    );
    expect(show(entries)).toEqual(["today", "quiet di", "both cy", "yesterday", "old"]);
  });

  test("only quiet friends: they still show", () => {
    expect(show(feedEntries({ friends: [friend("bo", "2026-12-14")], feed: [], together: [], asks: [], me: "me" }, now))).toEqual(["quiet bo"]);
  });
});
