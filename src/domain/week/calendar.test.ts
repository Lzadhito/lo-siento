import { describe, expect, test } from "vitest";
import { calendarMarks, sessionsOn } from "./calendar";

// 2026-12-14 is a Monday. "now" is Wednesday 16 Dec, noon in Jakarta.
const now = "2026-12-16T05:00:00Z";

describe("Home calendar marks (FB-023)", () => {
  test("a finished session marks its Jakarta day as done", () => {
    // 18:00 UTC on the 14th is already the 15th in Jakarta.
    const marks = calendarMarks(["2026-12-14T18:00:00Z", "2026-11-30T03:00:00Z"], [], now);
    expect(marks.get("2026-12-15")).toBe("done");
    expect(marks.get("2026-11-30")).toBe("done");
    expect(marks.has("2026-12-14")).toBe(false);
  });
  test("planned days are marked from today on, never before", () => {
    const marks = calendarMarks([], [0, 2, 4], now);
    expect(marks.has("2026-12-14")).toBe(false); // Monday went by: no mark at all
    expect(marks.get("2026-12-16")).toBe("planned");
    expect(marks.get("2026-12-18")).toBe("planned");
  });
  test("done wins over planned on the same day", () => {
    const marks = calendarMarks(["2026-12-16T02:00:00Z"], [2], now);
    expect(marks.get("2026-12-16")).toBe("done");
  });
  test("days with no session have no mark (nothing is 'missed')", () => {
    const marks = calendarMarks(["2026-12-10T02:00:00Z"], [], now);
    expect([...marks.values()]).toEqual(["done"]);
  });
  test("sessions on a day", () => {
    expect(sessionsOn(["2026-12-15T01:00:00Z", "2026-12-15T10:00:00Z", "2026-12-16T01:00:00Z"], "2026-12-15")).toBe(2);
  });
});

test("a class marks its day as done with an icon, also over a plan or a session (FB-026)", () => {
  const marks = calendarMarks(["2026-12-15T01:00:00Z"], [2], now, ["2026-12-16", "2026-12-15"]);
  expect(marks.get("2026-12-16")).toBe("class");
  expect(marks.get("2026-12-15")).toBe("class");
});
