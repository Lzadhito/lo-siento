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
 * FB-049 "Moving today?". Fixed words, so no free text ever travels. Inviting only: never time away, missed sessions,
 * body, or guilt (CLAUDE.md rule 3). The app shows the same words.
 */
export const QUESTIONS = { gym: "Gym today?", walk: "Walk today?", any: "Moving today?" } as const;
export const ANSWER_LABELS = { in: "I'm in 💪", later: "Later today 👍", next: "Next time 👋" } as const;

/** A question from an older app version has no kind. */
export const question = (kind: string | null | undefined) => QUESTIONS[kind as keyof typeof QUESTIONS] ?? QUESTIONS.any;

export const POKE_ASKS = "Up for a workout?";
export const pokedYou = (name: string) => `${name.trim() || "A friend"} poked you!`;

export function askPayload(name: string, kind: string | null): PushPayload {
  const who = name.trim() || "A friend";
  if (kind === "poke") return { title: `👉 ${pokedYou(name)}`, body: POKE_ASKS, url: "/friends", tag: "friend-question" };
  return { title: `${who}: ${question(kind)}`, body: "Tap to answer.", url: "/friends", tag: "friend-question" };
}

/** Only "I'm in" and "Later today" are pushed; "Next time" waits quietly in the app. */
export function answerPayload(name: string, answer: string): PushPayload {
  const who = name.trim() || "A friend";
  return { title: `${who}: ${ANSWER_LABELS[answer as keyof typeof ANSWER_LABELS] ?? "Answered"}`, body: "They answered your question.", url: "/friends", tag: "friend-answer" };
}

/** FB-083: an invite to train, or a yes to one. The day is in the app. */
export function invitePayload(name: string, answered: boolean): PushPayload {
  const who = name.trim() || "A friend";
  return answered
    ? { title: `${who} is in 💪`, body: "You have a workout together.", url: "/friends", tag: "friend-invite" }
    : { title: `${who} wants to train with you`, body: "Tap to see when.", url: "/friends", tag: "friend-invite" };
}

/** FB-083: an ask to race (or another goal), or the yes that starts it. */
export function racePayload(name: string, goal: number, started: boolean): PushPayload {
  const who = name.trim() || "A friend";
  return started
    ? { title: `You and ${who} are racing!`, body: `First to ${goal} workouts.`, url: "/friends?tab=race", tag: "friend-race" }
    : { title: `${who} wants to race you!`, body: `First to ${goal} workouts.`, url: "/friends?tab=race", tag: "friend-race" };
}
