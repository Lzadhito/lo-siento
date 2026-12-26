// FB-007 / FB-008: push payloads and copy. Shared by the Edge Functions and unit-tested in Vitest.
// Calm and plain (CLAUDE.md rule 3): no guilt, no "missed", no streaks.

export type PushPayload = { title: string; body: string; url: string; tag: string };

/** FB-007. Only sent on days the person put in their week plan, so it never nags. */
export function reminderPayload(): PushPayload {
  return { title: "Gym day on your plan", body: "Even a short session counts. See you there?", url: "/", tag: "workout-reminder" };
}

/** FB-008. Carries only the partner's name: no exercises, weights, food or body data. */
export function partnerPayload(name: string): PushPayload {
  const who = name.trim() || "Your partner";
  return { title: `${who} is working out`, body: "Cheer them on later, or join in.", url: "/partner", tag: "partner-session" };
}

/** A push service answers 404 or 410 when a phone's subscription is gone; that row can be deleted. */
export const isGone = (status: number | undefined) => status === 404 || status === 410;

/** F42: a friend started a session. Only the name, like the partner push. */
export function friendPayload(name: string): PushPayload {
  const who = name.trim() || "A friend";
  return { title: `${who} is working out`, body: "Cheer them on later, or join in.", url: "/friends", tag: "friend-session" };
}

/** FB-049: a high five on your workout, or the hand back on theirs. Only the name. */
export function highFivePayload(name: string, back: boolean): PushPayload {
  const who = name.trim() || "A friend";
  return back
    ? { title: `${who} high fived you back ✋`, body: "Nice one, both of you.", url: "/friends", tag: "friend-high-five" }
    : { title: `${who} high fived your workout ✋`, body: "Tap to high five back.", url: "/friends", tag: "friend-high-five" };
}

/**
 * F42 poke lines. Fixed, so no free text ever travels. Inviting only: never time away, missed sessions,
 * body, or guilt (CLAUDE.md rule 3). The app shows the same list; a poke stores only the line's number.
 */
export const POKE_LINES = [
  "Gym this week? Come along 💪",
  "Saving you a spot at the gym.",
  "Up for a session together?",
  "Fancy an easy workout this week?",
  "Thinking of you at the gym. Join me?",
] as const;

export const pokeLine = (id: number) => POKE_LINES[id] ?? POKE_LINES[0];

export function pokePayload(name: string, lineId: number): PushPayload {
  const who = name.trim() || "A friend";
  return { title: `${who} poked you`, body: pokeLine(lineId), url: "/friends", tag: "friend-poke" };
}
