import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../../data/db";
import { create } from "../../data/repo";
import type { Profile } from "../../data/types";
import { calibrateAfterSet1, dropSession, finishSession, logSet, saveSeatNote, startSession, stopExerciseForPain } from "./actions";
import { finishedSessions, openSession, readTraining, settingFor } from "./history";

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

  test("calibration: easy first set goes up one step and is saved", async () => {
    const next = await calibrateAfterSet1(profile, "leg_press", 40, "machine", { reps: 10, rir: 5, formBroke: false });
    expect(next).toBe(42.5);
    expect(settingFor(await readTraining(profile.id), "leg_press")?.current_weight_kg).toBe(42.5);
  });

  test("finishing a calibration session keeps the load and counts the session", async () => {
    const s = await session([[10, 3], [10, 3]], 42.5);
    expect(await finishSession(profile, s.id, 2)).toMatchObject([{ from: 42.5, to: 42.5, reason: "keep" }]);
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
    expect(await finishSession(profile, s.id, 1)).toMatchObject([{ from: 40, to: 40, reason: "keep" }]);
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
});
