import type { Profile } from "../data/types";
import { allExercises, CUSTOM_MAX_DAYS, customPackage, findExercise, findPackage } from "./index";

export const CUSTOM_MAX_MOVES = 10;

/** FB-104: what a day of My plan can hold: every weighted or strength move the app has. Warm-up, core and cardio come by themselves. */
export const customMoves = allExercises.filter((e) => e.kind === "load" && e.pattern !== null);

/** The saved days, cleaned: an unknown id (a newer app, a bad row) or an empty day is left out. */
export function customDays(profile: Pick<Profile, "custom_plan">): string[][] {
  const days = profile.custom_plan?.days;
  if (!Array.isArray(days)) return [];
  return days
    .map((d) => (Array.isArray(d) ? [...new Set(d.filter((id) => findExercise(id)?.kind === "load"))].slice(0, CUSTOM_MAX_MOVES) : []))
    .filter((d) => d.length > 0)
    .slice(0, CUSTOM_MAX_DAYS);
}

/** The ids of the sessions this person's package takes in turn. None for My plan before it is built. */
export function packageSessionIds(profile: Profile): string[] {
  const pkg = findPackage(profile.workout_package);
  if (!pkg) return [];
  const count = pkg === customPackage ? customDays(profile).length : pkg.sessions.length;
  return pkg.sessions.slice(0, count).map((s) => s.id);
}
