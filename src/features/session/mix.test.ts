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
    expect(mixes[0]).toEqual(["leg_press", "chest_press", "lat_pulldown", "glute_bridge", "farmer_carry"]);
    expect(mixes[2]!.slice(0, 5)).toEqual(["split_squat", "db_floor_press", "single_arm_cable_pulldown", "glute_drive_machine", "pallof_press"]);
    expect(mixes[4]!.slice(0, 5)).toEqual(["leg_press", "cable_chest_press", "lat_pulldown", "glute_bridge", "farmer_carry"]);
    expect(mixes[6]![1]).toBe("chest_press");
  });

  test("no two sessions in a row share a move, and none has one twice", () => {
    const { mixes } = train(20);
    mixes.forEach((m, i) => {
      expect(new Set(m).size).toBe(m.length);
      if (i) expect(m.filter((id) => mixes[i - 1]!.includes(id))).toEqual([]);
    });
  });

  test("from the second week two missing muscles join: arms in turn, and one of the rest", () => {
    const { mixes } = train(20);
    const added = mixes.map((m) => m.slice(5).map((id) => findExercise(id)!.pattern));
    expect(added.slice(0, 3)).toEqual([[], [], []]);
    const arms = added.slice(4).map((a) => a[0]!);
    arms.forEach((p, i) => expect([p, arms[i + 1] ?? "end"].sort()).toEqual(i + 1 < arms.length ? ["elbow_extension", "elbow_flexion"] : [p, "end"].sort()));
    expect(added.slice(-9).every((a) => a.length === 2)).toBe(true);
    expect(new Set(added.slice(-9).map((a) => a[1])).size).toBe(7);
  });

  test("a muscle trained in another session waits its turn", () => {
    const { t } = train(6);
    const next = at(6, t).items.at(-1)!.exercise.pattern!;
    const legsDay: Training = { ...t, sessions: [...t.sessions, { ...session(6, "A", true), focus: "legs" }], sets: [...t.sets, { ...setsOf(6, ["leg_press"])[0]!, pattern: next }] };
    expect(at(7, legsDay).items.at(-1)!.exercise.pattern).not.toBe(next);
  });

  test("a weak muscle goes first, and nothing is added twice for it", () => {
    const { t } = train(8);
    const s = t.sessions.at(-1)!;
    const pattern = findExercise(t.sets.filter((x) => x.session_id === s.id).at(-1)!.exercise_id)!.pattern!;
    const today = at(8, { ...t, sessions: [...t.sessions.slice(0, -1), { ...s, weak_muscles: [pattern] }] });
    expect(today.items.filter((i) => i.exercise.pattern === pattern)).toHaveLength(1);
    expect(today.items).toHaveLength(7);
  });

  test("nothing added on a rough or short day, and no leg muscle while the knee hurts", () => {
    const { t } = train(8);
    for (const o of [{ lowEnergy: true }, { back: true }]) expect(at(8, t, o).items).toHaveLength(5);
    expect(at(8, t, { short: true }).items).toHaveLength(3);
    const legs = ["calf_raise", "hip_abduction", "hip_adduction", "toe_raise"];
    for (let n = 6; n < 14; n++) expect(at(n, train(n).t, { knee: "stop_legs" }).items.slice(5).filter((i) => legs.includes(i.exercise.pattern!))).toEqual([]);
  });

  test("a move that today or the gym rules out loses its turn to one that fits", () => {
    const { t } = train(2);
    // Next is the split squat and the glute drive machine.
    expect(ids(at(2, t, { knee: "friendly" }))[0]).toBe("leg_press");
    const absent: Training = { ...t, machines: [{ ...row, id: "m", machine_id: "glute_drive_machine", status: "absent", miss_count: 2, photo_path: null }] as Training["machines"] };
    expect(ids(at(2, absent))).toContain("glute_bridge");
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
    const swap = (permanent: boolean) => ({ ...row, id: "w", session_id: "s0", from_exercise: "db_floor_press", to_exercise: "incline_pushup", reason: "bored", permanent });
    expect(ids(at(2, { ...t, swaps: [swap(false)] as Training["swaps"] }))[1]).toBe("cable_chest_press");
    expect(ids(at(2, { ...t, swaps: [{ ...swap(true), session_id: "older" }] as Training["swaps"] }))[1]).toBe("incline_pushup");
  });

  test("ready-made sessions stay as they are", () => {
    const { t } = train(6);
    expect(ids(at(6, t, { focus: "chest" }))).toEqual(["chest_press", "incline_pushup", "cable_chest_press", "lat_pulldown", "cable_row"]);
  });
});
