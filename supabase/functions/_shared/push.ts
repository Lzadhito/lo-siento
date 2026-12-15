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
