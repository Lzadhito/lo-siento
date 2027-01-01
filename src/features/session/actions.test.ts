import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../../data/db";
import { create } from "../../data/repo";
import type { Profile } from "../../data/types";
import { cancelWorkout, dropSession, finishSession, logSet, reopenSession, savePain, saveSeatNote, startSession, stopExerciseForPain } from "./actions";
import { canReopen, finishedSessions, openSession, readTraining, settingFor } from "./history";

let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", {
    user_id: null, household_id: null, display_name: "Sam", sex: "M", birth_year: 1990, height_cm: 170, weight_kg: 70,
    activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
});

async function session(sets: [number, number][], load = 40, template: "A" | "B" = "A", id = "leg_press") {
  const s = await startSession(profile, template, false);
  for (const [i, [reps, rir]] of sets.entries()) await logSet(profile, s.id, id, "squat", i + 1, load, reps, rir);
  return s;
}

describe("sessions", () => {
  test("an open session can be resumed and its sets survive", async () => {
    const s = await session([[10, 3]]);
    const t = await readTraining(profile.id);
    expect(openSession(t)?.id).toBe(s.id);
    expect(t.sets).toHaveLength(1);
  });

  test("finishing a calibration session keeps the load and counts the session", async () => {
    const s = await session([[10, 3], [10, 3]], 42.5);
    expect(await finishSession(profile, s.id, 2)).toMatchObject([{ from: 42.5, to: 42.5, reason: "calibrating" }]);
    const t = await readTraining(profile.id);
    expect(finishedSessions(t)).toHaveLength(1);
    expect(settingFor(t, "leg_press")).toMatchObject({ current_weight_kg: 42.5, calibrated: false });
  });

  test("after calibration, all sets at 12 with 2+ in reserve goes up", async () => {
    for (let n = 0; n < 2; n++) await finishSession(profile, (await session([[10, 3]], 40, n ? "B" : "A")).id, 1);
    const s = await session([[12, 2], [12, 2], [12, 3]], 40);
    const changes = await finishSession(profile, s.id, 2);
    expect(changes).toMatchObject([{ exerciseId: "leg_press", from: 40, to: 42.5, reason: "up" }]);
    expect(settingFor(await readTraining(profile.id), "leg_press")).toMatchObject({ current_weight_kg: 42.5, calibrated: true });
  });

  test("sharp pain drops the next load 20%", async () => {
    for (let n = 0; n < 2; n++) await finishSession(profile, (await session([[10, 3]], 40)).id, 1);
    const s = await session([[10, 3]], 40);
    await stopExerciseForPain(profile, s.id, "leg_press");
    const changes = await finishSession(profile, s.id, 1);
    expect(changes[0]).toMatchObject({ to: 32.5, reason: "pain" });
  });

  test("low energy keeps the load", async () => {
    for (let n = 0; n < 2; n++) await finishSession(profile, (await session([[10, 3]], 40)).id, 1);
    const s = await startSession(profile, "A", true);
    for (let i = 1; i <= 3; i++) await logSet(profile, s.id, "leg_press", "squat", i, 40, 12, 3);
    expect(await finishSession(profile, s.id, 1)).toMatchObject([{ from: 40, to: 40, reason: "held" }]);
  });

  test("a dropped session leaves no trace in the history", async () => {
    const s = await startSession(profile, "A", false);
    await dropSession(s.id);
    expect((await readTraining(profile.id)).sessions).toHaveLength(0);
  });

  test("seat notes are saved per exercise", async () => {
    await saveSeatNote(profile, "leg_press", "Seat 4, back pad 3");
    expect(settingFor(await readTraining(profile.id), "leg_press")?.seat_note).toBe("Seat 4, back pad 3");
  });

  test("FB-045: never answering reps left still moves the weight, after two sessions at the top", async () => {
    const log = async () => {
      const s = await startSession(profile, "A", false);
      for (let i = 1; i <= 3; i++) await logSet(profile, s.id, "leg_press", "squat", i, 40, 12, null);
      return finishSession(profile, s.id, null);
    };
    expect(await log()).toMatchObject([{ to: 40, reason: "once_more" }]);
    expect(await log()).toMatchObject([{ to: 42.5, reason: "up" }]);
  });

  test("FB-045: a lighter last set doesn't lower the next session", async () => {
    const s = await startSession(profile, "A", false);
    for (const [i, kg] of [40, 40, 32.5].entries()) await logSet(profile, s.id, "leg_press", "squat", i + 1, kg, 10, 2);
    expect(await finishSession(profile, s.id, null)).toMatchObject([{ from: 40, to: 40 }]);
  });

  test("FB-045: no automatic increase while pregnant, but a push-up never gets kilos either way", async () => {
    const s = await startSession({ ...profile, is_pregnant_or_breastfeeding: true }, "A", false);
    for (let i = 1; i <= 2; i++) await logSet(profile, s.id, "leg_press", "squat", i, 40, 12, 3);
    expect(await finishSession({ ...profile, is_pregnant_or_breastfeeding: true }, s.id, null)).toMatchObject([{ to: 40, reason: "held" }]);
    const p = await startSession(profile, "A", false);
    for (let i = 1; i <= 3; i++) await logSet(profile, p.id, "incline_pushup", "horizontal_push", i, "bodyweight", 20, 3);
    expect(await finishSession(profile, p.id, null)).toMatchObject([{ to: "bodyweight", automatic: false }]);
  });

  test("FB-045: knee mode holds the legs, not the arms", async () => {
    const s = await startSession(profile, "A", false);
    await savePain(profile, s.id, "knee", { score: 2 });
    for (const [id, pattern] of [["leg_press", "squat"], ["chest_press", "horizontal_push"]] as const)
      for (let i = 1; i <= 2; i++) await logSet(profile, s.id, id, pattern, i, 40, 12, 3);
    expect(await finishSession(profile, s.id, null)).toEqual(expect.arrayContaining([expect.objectContaining({ exerciseId: "leg_press", to: 40, reason: "held" }), expect.objectContaining({ exerciseId: "chest_press", to: 42.5, reason: "up" })]));
  });

  test("FB-045: carries go up after two long sessions", async () => {
    const log = async () => {
      const s = await startSession(profile, "A", false);
      for (let i = 1; i <= 2; i++) await logSet(profile, s.id, "farmer_carry", "carry", i, 10, 40, null);
      return finishSession(profile, s.id, null);
    };
    expect(await log()).toMatchObject([{ to: 10, reason: "once_more" }]);
    expect(await log()).toMatchObject([{ to: 12, reason: "up" }]);
  });

  test("FB-095: a finished workout can be reopened, and only when no other is open", async () => {
    const s = await session([[10, 3]], 40);
    await finishSession(profile, s.id, 1);
    expect(openSession(await readTraining(profile.id))).toBeUndefined();
    await reopenSession(s.id);
    const t = await readTraining(profile.id);
    expect(openSession(t)?.id).toBe(s.id);
    expect(canReopen(t, s.id)).toBe(true);
  });

  test("FB-095: no undo while another workout is open", async () => {
    const first = await session([[10, 3]], 40);
    await finishSession(profile, first.id, 1);
    const other = await startSession(profile, "B", false);
    const t = await readTraining(profile.id);
    expect(openSession(t)?.id).toBe(other.id);
    expect(canReopen(t, first.id)).toBe(false);
  });
});

describe("cancelling a workout (FB-101)", () => {
  test("a cancelled workout takes its sets and checks with it, and is not counted", async () => {
    const s = await session([[10, 3], [9, 2]]);
    await savePain(profile, s.id, "knee", { score: 2 });
    const other = await session([[8, 2]], 40, "B");
    await cancelWorkout(await readTraining(profile.id), s.id);
    const t = await readTraining(profile.id);
    expect(t.sessions.map((x) => x.id)).toEqual([other.id]);
    expect(t.sets.every((x) => x.session_id === other.id)).toBe(true);
    expect(t.pains.some((x) => x.session_id === s.id)).toBe(false);
    expect(finishedSessions(t)).toHaveLength(0);
  });
});
