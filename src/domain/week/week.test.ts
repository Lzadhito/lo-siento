import { describe, expect, test } from "vitest";
import { baseSets, daysBetween, weekStart } from "./week";

describe("weekStart (Asia/Jakarta, Monday-Sunday)", () => {
  test("Monday morning Jakarta is that Monday", () => {
    expect(weekStart("2026-12-13T17:00:00Z")).toBe("2026-12-14"); // Mon 00:00 Jakarta
  });
  test("Sunday night Jakarta still belongs to the old week", () => {
    expect(weekStart("2026-12-13T16:59:00Z")).toBe("2026-12-07"); // Sun 23:59 Jakarta
  });
  test("mid-week", () => {
    expect(weekStart("2026-12-17T05:00:00Z")).toBe("2026-12-14");
  });
});

describe("baseSets", () => {
  test("no finished session yet: week one, 2 sets", () => {
    expect(baseSets(null, "2026-12-20T05:00:00Z")).toBe(2);
  });
  test("same week as the first session: 2 sets", () => {
    expect(baseSets("2026-12-14T05:00:00Z", "2026-12-18T05:00:00Z")).toBe(2);
  });
  test("a later week: 3 sets", () => {
    expect(baseSets("2026-12-14T05:00:00Z", "2026-12-21T05:00:00Z")).toBe(3);
  });
  test("Sunday night to Monday crosses the week", () => {
    expect(baseSets("2026-12-13T05:00:00Z", "2026-12-13T17:30:00Z")).toBe(3);
  });
});

test("daysBetween", () => {
  expect(daysBetween("2026-12-01T00:00:00Z", "2026-12-16T00:00:00Z")).toBe(15);
});
