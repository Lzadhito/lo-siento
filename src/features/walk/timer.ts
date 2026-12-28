// The running walk. Plain screen state on this phone: it survives a reload or a closed app, and never syncs.

import { phasesOf } from "../../domain/walk/walk";
import { clearAlerts, setAlerts } from "../timer/alerts";
import * as copy from "./copy";

export type Timer = { startedAt: string; plan: number; move: string };

const key = (profileId: string) => `side-quest:walk-timer:${profileId}`;

export function readTimer(profileId: string): Timer | null {
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(key(profileId)) ?? "null") as Partial<Timer> | null;
    return v && typeof v.startedAt === "string" && typeof v.plan === "number" && typeof v.move === "string" ? (v as Timer) : null;
  } catch {
    return null;
  }
}

export function saveTimer(profileId: string, timer: Timer | null): void {
  try {
    if (timer) globalThis.localStorage?.setItem(key(profileId), JSON.stringify(timer));
    else globalThis.localStorage?.removeItem(key(profileId));
  } catch {
    // Private mode or full storage: the timer still runs while the screen is open.
  }
}

/** FB-069: every time the countdown reaches zero: brisk, cool down, done. */
export function alertWalk(timer: Timer | null): void {
  if (!timer) return clearAlerts("walk");
  const phases = phasesOf(timer.plan);
  let at = Date.parse(timer.startedAt);
  setAlerts(
    "walk",
    phases.map((p, i) => {
      at += p.minutes * 60_000;
      const next = phases[i + 1];
      return { at, title: next ? copy.phase[next.kind] : copy.bonus, url: "/today" };
    }),
  );
}
