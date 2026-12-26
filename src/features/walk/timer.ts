// The running walk. Plain screen state on this phone: it survives a reload or a closed app, and never syncs.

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
