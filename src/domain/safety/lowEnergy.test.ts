import { describe, expect, test } from "vitest";
import { dropsInARow, lowEnergyAlarm } from "./lowEnergy";

const s = (weight: number | null, reps: number) => ({ leg_press: { weight, reps } });

describe("dropsInARow", () => {
  test("two drops in a row", () => expect(dropsInARow([s(40, 12), s(40, 10), s(35, 10)])).toBe(true));
  test("one drop only", () => expect(dropsInARow([s(40, 10), s(40, 10), s(40, 9)])).toBe(false));
  test("going up is not a drop", () => expect(dropsInARow([s(40, 12), s(42.5, 10), s(42.5, 9)])).toBe(false));
  test("too few sessions", () => expect(dropsInARow([s(40, 12), s(35, 10)])).toBe(false));
  test("different exercises compare with their own last time", () => {
    expect(dropsInARow([{ a: { weight: 20, reps: 12 } }, { b: { weight: 10, reps: 12 } }, { a: { weight: 20, reps: 10 } }, { b: { weight: 10, reps: 10 } }])).toBe(true);
  });
});

describe("lowEnergyAlarm", () => {
  const drops = [s(40, 12), s(40, 10), s(35, 10)];
  const now = "2026-12-20T05:00:00Z"; // Sunday noon in Jakarta
  const log = (date: string, kcal: number) => ({ eaten_at: `${date}T05:00:00Z`, kcal });

  test("drops and low intake: eat or rest", () => {
    expect(lowEnergyAlarm({ sessions: drops, logs: [log("2026-12-19", 1000), log("2026-12-18", 1100)], allowanceKcal: 1800, now })).toBe("eat_or_rest");
  });
  test("drops and enough intake: nothing", () => {
    expect(lowEnergyAlarm({ sessions: drops, logs: [log("2026-12-19", 1700), log("2026-12-17", 1600)], allowanceKcal: 1800, now })).toBeNull();
  });
  test("today's and older entries don't count; empty: ask", () => {
    expect(lowEnergyAlarm({ sessions: drops, logs: [log("2026-12-20", 300), log("2026-12-16", 300)], allowanceKcal: 1800, now })).toBe("ask");
  });
  test("no drops: nothing, whatever the food", () => {
    expect(lowEnergyAlarm({ sessions: [s(40, 10), s(40, 11)], logs: [], allowanceKcal: 1800, now })).toBeNull();
  });
});
