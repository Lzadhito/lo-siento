import { describe, expect, test } from "vitest";
import { weeks } from "../consistency/consistency";
import { checkClass, classSuggestion, countedTimes, dayBefore, daysAgo, doneAt, togglePart, type BodyPart, type ClassDraft } from "./classes";

// Wednesday 16 Dec 2026, noon in Jakarta.
const now = "2026-12-16T05:00:00Z";
const types = { ids: ["muay_thai", "spin", "other"], other: "other" };
const draft: ClassDraft = { class_type: "muay_thai", custom_name: null, body_parts: ["full"], duration_min: 60, effort: "hard", done_on: "2026-12-16" };
const check = (over: Partial<ClassDraft>, keep: string | null = null) => {
  const r = checkClass({ ...draft, ...over }, now, types, keep);
  return r.ok ? "ok" : r.problem;
};

describe("days", () => {
  test("follow Jakarta, also around midnight", () => {
    // 18:00 UTC on the 15th is already the 16th in Jakarta.
    expect(daysAgo("2026-12-16", "2026-12-15T18:00:00Z")).toBe(0);
    expect(dayBefore("2026-12-15T18:00:00Z", 1)).toBe("2026-12-15");
    expect(doneAt("2026-12-15", now)).toBe("2026-12-15T05:00:00.000Z");
  });
});

describe("a class entry", () => {
  test("a full one is fine; each missing piece is named", () => {
    expect(check({})).toBe("ok");
    expect(check({ class_type: null })).toBe("type");
    expect(check({ class_type: "surfing" })).toBe("type");
    expect(check({ effort: null })).toBe("effort");
    expect(check({ body_parts: [] })).toBe("parts");
  });
  test("10 to 240 whole minutes", () => {
    expect([9, 10, 240, 241, 45.5, NaN].map((m) => check({ duration_min: m }))).toEqual(["duration", "ok", "ok", "duration", "duration", "duration"]);
  });
  test("Other needs a short name; the rest never keep one", () => {
    expect(check({ class_type: "other", custom_name: "  " })).toBe("name");
    expect(check({ class_type: "other", custom_name: "x".repeat(41) })).toBe("name");
    expect(checkClass({ ...draft, class_type: "other", custom_name: " Capoeira " }, now, types)).toMatchObject({ entry: { custom_name: "Capoeira" } });
    expect(checkClass({ ...draft, custom_name: "left over" }, now, types)).toMatchObject({ entry: { custom_name: null } });
  });
  test("today or yesterday; an edited class may keep its older day", () => {
    expect(check({ done_on: "2026-12-15" })).toBe("ok");
    expect(check({ done_on: "2026-12-14" })).toBe("day");
    expect(check({ done_on: "2026-12-17" })).toBe("day");
    expect(check({ done_on: "2026-12-10" }, "2026-12-10")).toBe("ok");
  });
  test("full body stands alone", () => {
    expect(togglePart(["legs", "core"], "full")).toEqual(["full"]);
    expect(togglePart(["full"], "legs")).toEqual(["legs"]);
    expect(togglePart(["core"], "legs")).toEqual(["legs", "core"]);
    expect(togglePart(["legs"], "legs")).toEqual([]);
  });
});

test("two gym sessions and a class complete a week of 3", () => {
  const counted = countedTimes(["2026-12-15T10:00:00Z", "2026-12-17T10:00:00Z"], [{ done_at: "2026-12-19T03:00:00Z" }]);
  expect(weeks(counted, 3, "2026-12-20T03:00:00Z").at(-1)).toMatchObject({ count: 3, complete: true });
});

describe("what to do after a class", () => {
  const cls = (parts: BodyPart[], ago = 1) => ({ done_on: dayBefore(now, ago), done_at: doneAt(dayBefore(now, ago), now), body_parts: parts });
  const pick = (classes: ReturnType<typeof cls>[], lastGym: string | null = null, kneeStop = false) => classSuggestion(classes, lastGym, now, kneeStop)?.pick ?? null;

  test("rest what the class worked", () => {
    expect(pick([cls(["legs"])])).toBe("upper");
    expect(pick([cls(["legs", "core"])])).toBe("upper");
    expect(pick([cls(["upper"])])).toBe("legs");
    expect(pick([cls(["full"], 0)])).toBe("short");
    expect(pick([cls(["legs", "upper"])])).toBe("short");
    expect(pick([cls(["core"])])).toBeNull();
    expect(pick([])).toBeNull();
  });
  test("two classes add up", () => expect(pick([cls(["legs"], 2), cls(["upper"], 1)])).toBe("short"));
  test("never legs when the knee says stop", () => {
    expect(pick([cls(["upper"])], null, true)).toBeNull();
    expect(pick([cls(["legs"])], null, true)).toBe("upper");
  });
  test("two days back still counts, three doesn't", () => {
    expect(pick([cls(["legs"], 2)])).toBe("upper");
    expect(pick([cls(["legs"], 3)])).toBeNull();
  });
  test("a gym session since then ends it; one before doesn't", () => {
    expect(pick([cls(["legs"], 1)], "2026-12-16T01:00:00Z")).toBeNull();
    expect(pick([cls(["legs"], 1)], "2026-12-14T01:00:00Z")).toBe("upper");
  });
});
