import { describe, expect, test } from "vitest";
import { jakartaDay, type Ask } from "./ask";
import { homeCard, nameList, newClaps, toAnswer, type Cheer } from "./highFive";
import type { FeedItem } from "./feed";

const now = new Date("2026-12-28T10:00:00Z");
const friends = new Set(["bo", "cy"]);
const cheer = (id: string, from_user: string, to_user: string, over: Partial<Cheer> = {}): Cheer => ({ id, from_user, to_user, session_id: "s1", emoji: "✋", created_at: "2026-12-28T08:00:00Z", ...over });
const item = (over: Partial<FeedItem> = {}): FeedItem => ({ session_id: "b1", user_id: "bo", display_name: "Bo", template: "A", variant: "full", finished_at: "2026-12-28T07:00:00Z", exercises: 5, sets: 15, ...over });

describe("hands to answer", () => {
  test("a friend's hand waits until I send mine back", () => {
    const got = cheer("r1", "bo", "me");
    expect(toAnswer([got], "me", friends, now)).toEqual([got]);
    expect(toAnswer([got, cheer("r2", "me", "bo")], "me", friends, now)).toEqual([]);
  });
  test("a hand back is never itself something to answer", () => {
    expect(toAnswer([cheer("r1", "me", "bo"), cheer("r2", "bo", "me")], "me", friends, now)).toEqual([]);
  });
  test("not from strangers, not other emoji, not old, not deleted", () => {
    const all = [cheer("a", "zed", "me"), cheer("b", "bo", "me", { emoji: "🔥" }), cheer("c", "bo", "me", { created_at: "2026-12-20T00:00:00Z" }), cheer("d", "cy", "me", { deleted_at: "x" })];
    expect(toAnswer(all, "me", friends, now)).toEqual([]);
  });
  test("two hands from two phones ask once", () => {
    expect(toAnswer([cheer("a", "bo", "me"), cheer("b", "bo", "me")], "me", friends, now)).toHaveLength(1);
  });
});

describe("claps", () => {
  const both = [cheer("r1", "bo", "me"), cheer("r2", "me", "bo", { created_at: "2026-12-28T09:00:00Z" })];
  test("both people get the same clap, once", () => {
    expect(newClaps(both, "me", friends, [], now)).toEqual([{ key: "r2", friend: "bo" }]);
    expect(newClaps(both, "bo", new Set(["me"]), [], now)).toEqual([{ key: "r2", friend: "me" }]);
    expect(newClaps(both, "me", friends, ["r2"], now)).toEqual([]);
  });
  test("one hand, different workouts, or long ago: none", () => {
    expect(newClaps([both[0]!], "me", friends, [], now)).toEqual([]);
    expect(newClaps([both[0]!, cheer("r3", "me", "bo", { session_id: "other" })], "me", friends, [], now)).toEqual([]);
    expect(newClaps(both, "me", friends, [], new Date("2027-01-05T00:00:00Z"))).toEqual([]);
  });
});

describe("the one card on Home", () => {
  const base = { feed: [] as FeedItem[], cheers: [] as Cheer[], asks: [] as Ask[], me: "me", friends, seen: [] as string[] };
  test("today's question comes before older things, then the answer to mine", () => {
    const at = now.toISOString();
    const q: Ask = { id: "q", from_user: "bo", to_user: "me", day: jakartaDay(now), kind: "gym", created_at: at };
    const a: Ask = { ...q, id: "a", from_user: "me", to_user: "bo", answer: "in" };
    expect(homeCard({ ...base, feed: [item()], asks: [a, q] }, now)).toEqual({ card: { kind: "question", ask: q }, more: true });
    expect(homeCard({ ...base, asks: [a, { ...q, answer: "later" }] }, now)).toEqual({ card: { kind: "answer", ask: a }, more: false });
    expect(homeCard({ ...base, asks: [a], seen: ["answer:a"] }, now).card).toBeNull();
  });
  test("nothing to answer: no card", () => {
    expect(homeCard(base, now)).toEqual({ card: null, more: false });
    expect(homeCard({ ...base, feed: [item({ user_id: "zed" })] }, now).card).toBeNull();
    expect(homeCard({ ...base, feed: [item({ finished_at: "2026-12-24T07:00:00Z" })] }, now).card).toBeNull();
  });
  test("newest workout first, and says there is more", () => {
    const r = homeCard({ ...base, feed: [item(), item({ session_id: "c1", user_id: "cy", finished_at: "2026-12-28T09:30:00Z" })] }, now);
    expect(r).toMatchObject({ card: { kind: "workout", item: { session_id: "c1" } }, more: true });
  });
  test("a cheered workout leaves the card", () => {
    expect(homeCard({ ...base, feed: [item()], cheers: [cheer("r", "me", "bo", { session_id: "b1", emoji: "🔥" })] }, now).card).toBeNull();
  });
  test("a newer hand for me beats an older workout; a clap beats both", () => {
    const got = cheer("r1", "bo", "me");
    expect(homeCard({ ...base, feed: [item()], cheers: [got] }, now)).toMatchObject({ card: { kind: "back", cheer: { id: "r1" } }, more: true });
    expect(homeCard({ ...base, feed: [item()], cheers: [got, cheer("r2", "me", "bo")] }, now)).toMatchObject({ card: { kind: "clap" }, more: true });
  });
});

test("name list", () => {
  expect([nameList([]), nameList(["Bo", "Bo"]), nameList(["Bo", "Cy"]), nameList(["Bo", "Cy", "Di"])]).toEqual(["", "Bo", "Bo and Cy", "Bo, Cy and Di"]);
});
