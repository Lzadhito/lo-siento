import { expect, test } from "vitest";
import { compare, summarize } from "./summary";

const row = { id: "x", created_at: "", updated_at: "", deleted_at: null, profile_id: "p" };

test("summary from own rows", () => {
  const s = summarize({
    completeWeeks: 2,
    sessions: [
      { ...row, template: "A", variant: "full", started_at: "", finished_at: "2026-12-14T05:00:00Z", soreness: 4, back_note: null },
      { ...row, template: "B", variant: "short", started_at: "", finished_at: null, soreness: null, back_note: null },
    ],
    logs: [
      { ...row, eaten_at: "2026-12-14T05:00:00Z", text: "a", items: [], kcal: 1, protein_g: 1, source: "catalog", status: "ok", corrected: false },
      { ...row, eaten_at: "2026-12-15T05:00:00Z", text: "b", items: [], kcal: null, protein_g: null, source: "manual", status: "pending", corrected: false },
    ],
    metrics: [{ ...row, date: "2026-12-14", weight_kg: 76, waist_cm: null }],
    swaps: [{ ...row, session_id: "s", from_exercise: "a", to_exercise: "b", reason: "busy" }],
    machines: [{ ...row, machine_id: "m", status: "found", miss_count: 0, photo_path: null }],
    pains: [{ ...row, session_id: null, area: "knee", score: 2, sharp: false, swelling: false, unstable: false }],
  });
  expect(s).toMatchObject({
    completeWeeks: 2, sessionsFinished: 1, sessionsStarted: 2, latestWeight: 76, foodDaysPerWeek: 2, freeTextShare: 50,
    aiCorrectedShare: null, swapReasons: { busy: 1 }, machinesFound: 1, backOrKneeComplaints: 1, heavySoreness: 1,
  });
});

test("compare", () => {
  expect(compare(2, 4)).toBe("easier");
  expect(compare(3, 2)).toBe("harder");
  expect(compare(3, 3)).toBe("same");
});
