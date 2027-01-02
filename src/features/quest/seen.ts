import { STRENGTH_OFFER_QUIET_DAYS } from "../../domain/constants";

// What this phone has already celebrated or been told "Not now". Screen state only: it never syncs.
const stepsKey = (profileId: string) => `side-quest:steps-seen:${profileId}`;
const offerKey = (profileId: string) => `side-quest:strength-later:${profileId}`;

const read = (key: string) => {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? Number(raw) : null;
  } catch {
    return null;
  }
};
const write = (key: string, n: number) => {
  try {
    globalThis.localStorage?.setItem(key, String(n));
  } catch {
    // Private mode or full storage: it may show again, which is harmless.
  }
};

/** Steps already celebrated here, or null when this phone hasn't looked yet. */
export const readStepsSeen = (profileId: string) => read(stepsKey(profileId));
export const markStepsSeen = (profileId: string, steps: number) => write(stepsKey(profileId), steps);

export const strengthQuiet = (profileId: string, now = Date.now()) => now - (read(offerKey(profileId)) ?? 0) < STRENGTH_OFFER_QUIET_DAYS * 86_400_000;
export const quietStrength = (profileId: string, now = Date.now()) => write(offerKey(profileId), now);

const shieldsKey = (profileId: string) => `side-quest:shields-seen:${profileId}`;
/** FB-090: finished shields already celebrated here, or null when this phone hasn't looked yet. */
export const readShieldsSeen = (profileId: string) => read(shieldsKey(profileId));
export const markShieldsSeen = (profileId: string, n: number) => write(shieldsKey(profileId), n);
