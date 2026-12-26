import { describe, expect, test } from "vitest";
import { answerKey, askedToday, jakartaDay, newAnswers, newTogether, toMe, type Ask } from "./ask";

const now = new Date("2026-12-20T10:00:00Z");
const afterMidnight = new Date("2026-12-20T17:30:00Z"); // already the 21st in Jakarta
const ask = (id: string, from_user: string, to_user: string, over: Partial<Ask> = {}): Ask => ({ id, from_user, to_user, day: "2026-12-20", kind: "gym", created_at: `2026-12-20T0${id}:00:00Z`, ...over });
const friends = new Set(["bo", "cy"]);

describe("Moving today?", () => {
  test("Jakarta day turns at 17:00 UTC", () => {
    expect(jakartaDay("2026-12-20T16:59:00Z")).toBe("2026-12-20");
    expect(jakartaDay("2026-12-20T17:00:00Z")).toBe("2026-12-21");
  });

  test("one question per friend per Jakarta day", () => {
    const all = [ask("1", "me", "bo")];
    expect(askedToday(all, "me", "bo", now)?.id).toBe("1");
    expect(askedToday(all, "me", "cy", now)).toBeUndefined();
    expect(askedToday(all, "bo", "me", now)).toBeUndefined(); // my question doesn't use up theirs
    expect(askedToday(all, "me", "bo", afterMidnight)).toBeUndefined();
    expect(askedToday([{ ...all[0]!, deleted_at: "x" }], "me", "bo", now)).toBeUndefined();
  });

  test("questions to me: friends only, newest first, gone once answered or when the day ends", () => {
    const all = [ask("1", "bo", "me"), ask("2", "cy", "me", { kind: null }), ask("3", "zed", "me"), ask("4", "bo", "cy")];
    expect(toMe(all, "me", friends, now).map((a) => a.id)).toEqual(["2", "1"]);
    expect(toMe([{ ...all[0]!, answer: "next" }], "me", friends, now)).toEqual([]);
    expect(toMe(all, "me", friends, afterMidnight)).toEqual([]);
  });

  test("answers to my questions show once; without an answer there is nothing to show", () => {
    const answered = ask("1", "me", "bo", { answer: "next" });
    expect(newAnswers([answered, ask("2", "me", "cy")], "me", friends, [], now)).toEqual([answered]);
    expect(newAnswers([answered], "me", friends, [answerKey(answered)], now)).toEqual([]);
    expect(newAnswers([answered], "me", new Set(), [], now)).toEqual([]);
    expect(newAnswers([answered], "me", friends, [], afterMidnight)).toEqual([]);
  });
});

describe("Together day", () => {
  const day = (d: string, name = "Bo") => ({ day: d, user_id: name, display_name: name });

  test("one celebration a day, however many friends", () => {
    const t = newTogether([day("2026-12-20"), day("2026-12-20", "Cy")], [], now);
    expect(t).toEqual({ keys: ["together:2026-12-20"], today: true, names: ["Bo", "Cy"] });
    expect(newTogether([day("2026-12-20"), day("2026-12-20", "Di")], t!.keys, now)).toBeNull();
  });

  test("yesterday still counts, today's goes first, older ones never pop up", () => {
    expect(newTogether([day("2026-12-19")], [], now)).toMatchObject({ today: false, names: ["Bo"] });
    expect(newTogether([day("2026-12-19"), day("2026-12-20", "Cy")], [], now)).toEqual({ keys: ["together:2026-12-20", "together:2026-12-19"], today: true, names: ["Cy"] });
    expect(newTogether([day("2026-12-18")], [], now)).toBeNull();
    expect(newTogether([], [], now)).toBeNull();
  });
});
