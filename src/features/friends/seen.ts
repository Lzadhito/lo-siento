// What this phone already showed of friends' answers and requests: claps it played and things the Friends page
// opened on. Plain screen state, so it lives in localStorage and never syncs.

const key = (me: string) => `lo-siento:friends-seen:${me}`;
const KEEP = 300;

export function seenIds(me: string): string[] {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(key(me)) ?? "[]") as string[];
  } catch {
    return [];
  }
}

export function markSeen(me: string, ids: readonly string[]): void {
  const old = seenIds(me);
  const fresh = ids.filter((id) => !old.includes(id));
  if (fresh.length === 0) return;
  try {
    globalThis.localStorage?.setItem(key(me), JSON.stringify([...old, ...fresh].slice(-KEEP)));
  } catch {
    // Private mode or full storage: it may show again, which is harmless.
  }
}
