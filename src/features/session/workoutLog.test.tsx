import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../../data/db";
import { create } from "../../data/repo";
import type { Profile } from "../../data/types";
import { recapOf } from "../achievements/recap";
import { addFinishedSet, correctFinishedSet, finishSession, logSet, removeFinishedSet, removeWorkout, savePain, startSession } from "./actions";
import { finishedSessions, readTraining, settingFor, setsInSession } from "./history";

let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", {
    user_id: null, household_id: null, display_name: "Sam", sex: "M", birth_year: 1990, height_cm: 170, weight_kg: 70,
    activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
});

async function workout(load: number, sets = 2) {
  const s = await startSession(profile, "A", false);
  for (let n = 1; n <= sets; n++) await logSet(profile, s.id, "leg_press", "squat", n, load, 10, 3);
  await finishSession(profile, s.id, null);
  return s.id;
}
const saved = async () => settingFor(await readTraining(profile.id), "leg_press")?.current_weight_kg;
const rows = async (id: string) => setsInSession(await readTraining(profile.id), id);

describe("FB-105: changing a finished workout", () => {
  test("a corrected weight in the latest workout moves the saved load", async () => {
    const id = await workout(400, 1);
    await correctFinishedSet(profile, (await rows(id))[0]!, 40, 10);
    expect(await rows(id)).toMatchObject([{ weight_kg: 40, reps: 10 }]);
    expect(await saved()).toBe(40);
  });

  test("fixing an older workout leaves the load from the newer one", async () => {
    const old = await workout(40);
    await workout(45);
    await correctFinishedSet(profile, (await rows(old))[0]!, 20, 10);
    expect(await saved()).toBe(45);
  });

  test("sets can be added and removed, and stay numbered in order", async () => {
    const id = await workout(40);
    await addFinishedSet(profile, (await rows(id)).at(-1)!);
    expect((await rows(id)).map((r) => r.set_no)).toEqual([1, 2, 3]);
    await removeFinishedSet(profile, (await rows(id))[0]!);
    expect((await rows(id)).map((r) => r.set_no)).toEqual([1, 2]);
  });

  test("removing a workout takes its sets, falls back to the load before it, and keeps pain checks", async () => {
    await workout(40);
    const id = await workout(400);
    await savePain(profile, id, "knee", { score: 4 });
    await removeWorkout(profile, id);
    const t = await readTraining(profile.id);
    expect(finishedSessions(t)).toHaveLength(1);
    expect(t.sets.filter((s) => s.session_id === id)).toEqual([]);
    expect(t.pains.filter((p) => p.session_id === id)).toHaveLength(1);
    expect(await saved()).toBe(40);
  });

  test("removing the only workout clears the load it left behind", async () => {
    await removeWorkout(profile, await workout(400));
    expect(await saved()).toBeNull();
  });
});

describe("FB-106: a past workout's finish screen", () => {
  test("shows what that workout did, not what came after", async () => {
    const first = await workout(40);
    const second = await workout(45);
    const t = await readTraining(profile.id);
    expect(recapOf(t, profile, first)).toMatchObject({ from: 0, week: 1, quest: { steps: 1 } });
    expect(recapOf(t, profile, first)!.unlocked.map((a) => a.id)).toContain("first-session");
    expect(recapOf(t, profile, second)!.unlocked.map((a) => a.id)).not.toContain("first-session");
    await removeWorkout(profile, second);
    expect(recapOf(await readTraining(profile.id), profile, second)).toBeNull();
  });
});
