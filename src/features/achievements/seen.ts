// Which achievements this person has already celebrated. Plain screen state on this phone, so it
// lives in localStorage and never syncs. Missing means this phone hasn't checked yet.

const key = (profileId: string) => `lo-siento:achievements-seen:${profileId}`;

export function readSeen(profileId: string): Set<string> | null {
  try {
    const raw = globalThis.localStorage?.getItem(key(profileId));
    return raw === null || raw === undefined ? null : new Set(JSON.parse(raw) as string[]);
  } catch {
    return null;
  }
}

export function markSeen(profileId: string, ids: Iterable<string>): void {
  const all = new Set([...(readSeen(profileId) ?? []), ...ids]);
  try {
    globalThis.localStorage?.setItem(key(profileId), JSON.stringify([...all]));
  } catch {
    // Private mode or full storage: the moment may show again, which is harmless.
  }
}
