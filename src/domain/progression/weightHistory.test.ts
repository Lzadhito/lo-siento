import { describe, expect, test } from "vitest";
import { axisTicks, weightHistory } from "./weightHistory";

describe("weightHistory (FB-050)", () => {
  test("nothing logged", () => expect(weightHistory([])).toBeNull());

  test("the heaviest set of each day, oldest first, with every set kept", () => {
    const h = weightHistory([
      { day: "2026-12-10", kg: 22.5, reps: 8 },
      { day: "2026-12-03", kg: 20, reps: 12 },
      { day: "2026-12-03", kg: 25, reps: 8 },
      { day: "2026-12-10", kg: 20, reps: 12 },
    ])!;
    expect(h.days.map((d) => [d.day, d.value])).toEqual([["2026-12-03", 25], ["2026-12-10", 22.5]]);
    expect(h.days[1]!.sets).toEqual([{ kg: 22.5, reps: 8 }, { kg: 20, reps: 12 }]);
    expect(h).toMatchObject({ metric: "kg", first: 25, now: 22.5, best: 25 });
  });

  test("a move without weight shows its best reps", () => {
    expect(weightHistory([{ day: "2026-12-03", kg: null, reps: 10 }, { day: "2026-12-03", kg: null, reps: 12 }])).toMatchObject({ metric: "count", now: 12 });
  });

  test("once a weight is added, earlier days count as 0 kg", () => {
    const h = weightHistory([{ day: "2026-12-03", kg: null, reps: 15 }, { day: "2026-12-10", kg: 4, reps: 10 }])!;
    expect(h.metric).toBe("kg");
    expect(h.days.map((d) => d.value)).toEqual([0, 4]);
  });
});

describe("axisTicks", () => {
  test.each([
    [[20, 32.5], [20, 25, 30, 35]],
    [[40], [39, 40, 41]],
    [[0], [0, 1]],
    [[0, 4], [0, 2, 4]],
  ])("%j", (values, ticks) => {
    expect(axisTicks(values)).toEqual(ticks);
  });

  test("never more than 5 values, always around the data", () => {
    for (let min = 0; min <= 120; min += 2.5)
      for (let span = 0; span <= 150; span += 2.5) {
        const t = axisTicks([min, min + span]);
        expect(t.length, `${min} + ${span}`).toBeLessThanOrEqual(5);
        expect(t[0]).toBeLessThanOrEqual(min);
        expect(t.at(-1)).toBeGreaterThanOrEqual(min + span);
      }
  });
});
