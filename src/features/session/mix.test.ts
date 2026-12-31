import { describe, expect, test } from "vitest";
import type { Profile } from "../../data/types";
import { findExercise } from "../../content";
import { buildToday, type TodayInput } from "./plan";
import { emptyTraining, type Training } from "./history";

// FB-073: full body changes from session to session (docs/RULES.md "Full body mix").
const profile = { tier: "tier_1", sex: "M", sessions_per_week: 3 } as Profile;
const row = { profile_id: "p", created_at: "2026-11-01T00:00:00Z", updated_at: "2026-11-01T00:00:00Z", deleted_at: null };
const day = (n: number) => new Date(Date.UTC(2026, 10, 2 + 2 * n, 5)).toISOString();
const base = { profile, lowEnergy: false, knee: "none" as const };
const at = (n: number, t: Training, o: Partial<TodayInput> = {}) => buildToday({ ...base, training: t, now: day(n), ...o });
const ids = (t: ReturnType<typeof buildToday>) => t.items.map((i) => i.exercise.id);

const session = (n: number, template: "A" | "B", finished: boolean) => ({ ...row, id: `s${n}`, template, variant: "full" as const, started_at: day(n), finished_at: finished ? day(n) : null, soreness: 1, back_note: null });
const setsOf = (n: number, exercises: string[]) =>
  exercises.map((id) => ({ ...row, id: `s${n}${id}`, session_id: `s${n}`, exercise_id: id, pattern: findExercise(id)!.pattern, set_no: 1, weight_kg: 10, reps: 10, reps_in_reserve: 2 }));

/** Does the recommended session `count` times, one every other day. */
function train(count: number) {
  let t: Training = emptyTraining;
  const mixes: string[][] = [];
  for (let n = 0; n < count; n++) {
    const today = at(n, t);
    mixes.push(ids(today));
    t = { ...t, sessions: [...t.sessions, session(n, today.template, true)], sets: [...t.sets, ...setsOf(n, ids(today))] };
  }
  return { t, mixes };
}

describe("full body mix (FB-073)", () => {
  test("the same muscles come back with another move, then the first one returns", () => {
    const { mixes } = train(8);
    expect(mixes[0]).toEqual(["leg_press", "chest_press", "chest_supported_db_row", "leg_curl", "shoulder_press", "standing_calf_raise", "db_curl"]);
    expect(mixes[2]!.slice(0, 5)).toEqual(["split_squat", "cable_chest_press", "machine_row", "ball_leg_curl", "seated_db_shoulder_press"]);
    expect(mixes[4]!.slice(0, 3)).toEqual(["leg_press", "chest_press", "cable_row"]);
    expect(mixes[6]![2]).toBe("chest_supported_db_row");
  });

  test("no two sessions in a row share a move, and none has one twice", () => {
    const { mixes } = train(20);
    mixes.forEach((m, i) => {
      expect(new Set(m).size).toBe(m.length);
      if (i) expect(m.filter((id) => mixes[i - 1]!.includes(id))).toEqual([]);
    });
  });

  test("seven moves every time: nothing is added on top", () => {
    const { mixes } = train(20);
    for (const m of mixes) expect(m).toHaveLength(7);
  });

  test("a rough day keeps the list, a short one the first three", () => {
    const { t } = train(8);
    for (const o of [{ lowEnergy: true }, { back: true }]) expect(at(8, t, o).items).toHaveLength(7);
    expect(at(8, t, { short: true }).items).toHaveLength(3);
  });

  test("a move that today or the gym rules out loses its turn to one that fits", () => {
    const { t } = train(2);
    // Next is the split squat.
    expect(ids(at(2, t, { knee: "friendly" }))[0]).toBe("leg_press");
    const absent: Training = { ...t, machines: [{ ...row, id: "m", machine_id: "glute_drive_machine", status: "absent", miss_count: 2, photo_path: null }] as Training["machines"] };
    // The glute slot is in B: its second time would be the machine.
    expect(ids(at(3, { ...train(3).t, machines: absent.machines }))).toContain("glute_bridge");
  });

  test("the open session keeps the mix Today showed, whatever is logged, swapped or missing", () => {
    const { t } = train(6);
    const before = ids(at(6, t));
    const open = { ...session(6, "A", false) };
    const later = new Date(Date.parse(day(6)) + 60_000).toISOString();
    const during: Training = {
      ...t,
      sessions: [...t.sessions, open],
      sets: [...t.sets, ...setsOf(6, before.slice(0, 3))],
      pains: [{ ...row, id: "k", session_id: "s6", area: "knee", score: 0, sharp: false, swelling: false, unstable: false }],
      machines: [{ ...row, id: "m", machine_id: "cable_station", status: "absent", miss_count: 2, photo_path: null, updated_at: later }] as Training["machines"],
    };
    expect(ids(at(6, during, { sessionId: "s6" }))).toEqual(before);
    const slot = at(6, during, { sessionId: "s6" }).items[1]!.slot;
    const swap = { ...row, id: "w", created_at: later, session_id: "s6", from_exercise: slot, to_exercise: "incline_pushup", reason: "bored", permanent: true };
    const after = ids(at(6, { ...during, swaps: [swap] as Training["swaps"] }, { sessionId: "s6" }));
    expect(after).toEqual(before.map((id) => (id === slot ? "incline_pushup" : id)));
  });

  test("a move swapped away had its turn; a swap for good keeps standing in", () => {
    const { t } = train(2);
    const swap = (permanent: boolean) => ({ ...row, id: "w", session_id: "s0", from_exercise: "cable_chest_press", to_exercise: "incline_pushup", reason: "bored", permanent });
    expect(ids(at(2, { ...t, swaps: [swap(false)] as Training["swaps"] }))[1]).toBe("chest_press");
    expect(ids(at(2, { ...t, swaps: [{ ...swap(true), session_id: "older" }] as Training["swaps"] }))[1]).toBe("incline_pushup");
  });

  test("ready-made sessions stay as they are", () => {
    const { t } = train(6);
    expect(ids(at(6, t, { focus: "chest" }))).toEqual(["chest_press", "incline_pushup", "cable_chest_press", "lat_pulldown", "cable_row"]);
  });
});
