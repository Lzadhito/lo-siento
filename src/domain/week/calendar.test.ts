import { describe, expect, test } from "vitest";
import { calendarMarks, sessionsOn } from "./calendar";
import { daysThisWeek } from "./week";

describe("Home calendar marks (FB-023)", () => {
  test("a finished session marks its Jakarta day as done", () => {
    // 18:00 UTC on the 14th is already the 15th in Jakarta.
    const marks = calendarMarks(["2026-12-14T18:00:00Z", "2026-11-30T03:00:00Z"]);
    expect(marks.get("2026-12-15")).toBe("done");
    expect(marks.get("2026-11-30")).toBe("done");
    expect(marks.has("2026-12-14")).toBe(false);
  });
  test("days with no session have no mark (nothing is 'missed')", () => {
    const marks = calendarMarks(["2026-12-10T02:00:00Z"]);
    expect([...marks.values()]).toEqual(["done"]);
  });
  test("sessions on a day", () => {
    expect(sessionsOn(["2026-12-15T01:00:00Z", "2026-12-15T10:00:00Z", "2026-12-16T01:00:00Z"], "2026-12-15")).toBe(2);
  });
});

test("a class marks its day as done with an icon, also over a session (FB-026)", () => {
  const marks = calendarMarks(["2026-12-15T01:00:00Z"], ["2026-12-16", "2026-12-15"]);
  expect(marks.get("2026-12-16")).toBe("class");
  expect(marks.get("2026-12-15")).toBe("class");
});

test("days this week: two workouts on one day are one day, last week doesn't count (FB-100)", () => {
  const now = "2026-12-16T05:00:00Z";
  expect(daysThisWeek(["2026-12-15T01:00:00Z", "2026-12-15T10:00:00Z", "2026-12-16T01:00:00Z", "2026-12-12T01:00:00Z"], now)).toBe(2);
});
