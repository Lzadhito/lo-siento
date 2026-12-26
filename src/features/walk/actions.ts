import type { ClassLog, Profile } from "../../data/types";
import type { Effort } from "../../domain/classes/classes";
import { minutesOn } from "../../domain/walk/walk";
import { saveClass } from "../classes/actions";
import { localDate } from "../../domain/week/week";
import { countedWorkouts, readTraining } from "../session/history";
import * as copy from "./copy";

export type WalkEntry = { move: string; minutes: number; effort: Effort; day: string };

/** Saves or changes a walk and says what the day adds up to. Stored as a class_logs row, so it syncs and stays private like one. */
export async function saveWalk(profile: Profile, w: WalkEntry, existing?: ClassLog, now: Date = new Date()): Promise<string> {
  await saveClass(profile, { class_type: w.move, custom_name: null, body_parts: ["legs"], duration_min: w.minutes, effort: w.effort, done_on: w.day }, existing, now);
  if (existing) return copy.updated;
  const t = await readTraining(profile.id);
  return countedWorkouts(t).some((at) => localDate(at) === w.day) ? copy.savedPlain : copy.saved(minutesOn(t.walks, w.day));
}

