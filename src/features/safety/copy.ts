import type { Reason } from "../../domain/progression/progression";
import type { GuideReason } from "../../domain/progression/guide";
import type { HandStatus, KneeStatus } from "../../domain/safety/safety";

// Calm and plain. No "failed", "debt", "streak" or "missed", and no red for a shortened or stopped session (CLAUDE.md rule 3).
// Safety wording is general guidance, not medical advice. Dito reads all of this before the dry run.

export const notMedicalAdvice = "This app gives general guidance. It isn't medical advice.";

/** First screening (F09), asked in onboarding or before the first session. */
export const screening = { question: "Anything we should know about?", back: "Back problems", knee: "Knee problems" };

/** The quick check before each session: one card of tap-to-pick icons. Nothing picked means all good. */
export const quickCheck = {
  intro: "Optional. All good? Just start. Otherwise tap what fits.",
  signs: "Any of these today?",
  feel: "How's your body?",
  picked: (labels: string[]) => `Picked: ${labels.join(", ")}`,
};

/** The body answers, in the order they are shown. `effect` is the legend's short line on what changes today. */
export const BODY_CHECKS = [
  { key: "knee", icon: "knee", label: "Knee hurts", effect: "Leg exercises sit out." },
  { key: "back", icon: "back", label: "Back hurts", effect: "No carries, overhead presses or standing weights." },
  { key: "hand", icon: "hand", label: "Hand or wrist hurts", effect: "No gripping or leaning on your hands." },
  { key: "lowEnergy", icon: "low", label: "Low energy or poor sleep", effect: "Same weights, one set fewer." },
] as const;

/** The "?" text button beside the quick check title, and the sheet it opens. */
export const legend = {
  open: "What the icons mean",
  title: "What the icons mean",
  signs: "Tap one and we stop for today. It's worth seeing a doctor first.",
};

export const dangerStop = {
  title: "Let's stop for today",
  body: "What you described is a sign to rest and get checked by a doctor before you train. That's a good call, and nothing is lost.",
};

export const kneeStop = "Your knee needs a rest day. Skipping the leg exercises today. Upper body and core are still on, and it's worth asking a doctor about it.";
export const kneeFriendly = "Knee mode is on: gentler warm-up, and we'll take it easy on the legs. Two pain-free sessions and it switches off.";
/** Session note for a hurt hand: no gripping, no leaning on the hands. A swollen hand is worth a check-up. */
export const handRest = (side: "left" | "right" | "both") =>
  `Resting your ${side === "both" ? "hands" : `${side} hand`} today. No gripping or leaning on your hands, so presses, pulls and carries sit this one out. If it's swollen or getting worse, it's worth getting it checked.`;
/** Knee and hand together: only the bridge, core and cardio fit, so the single notes above would contradict each other. */
export const kneeAndHandStop =
  "Resting your knee and your hands today, so it's a short core day: no leg exercises, no gripping. If either is swollen or getting worse, it's worth getting it checked.";
export const backRest =
  "Your back's sore, so no carries, no overhead pressing and no standing weights today. Weights don't go up. Skip anything that hurts, and if it isn't better in a few weeks, see a doctor or physio.";
export const lowEnergyNote = "Low energy today. Same weights, one set fewer.";
/** Why today's workout looks the way it does. Shown on the Today page as chips are tapped, and in the session. */
export function checkNotes(c: { knee: KneeStatus; kneeMode: boolean; hand: HandStatus; back: boolean; lowEnergy: boolean }): string[] {
  const list: string[] = [];
  if (c.knee === "stop_legs" && c.hand !== "none") list.push(kneeAndHandStop);
  else {
    if (c.knee === "stop_legs") list.push(kneeStop);
    else if (c.kneeMode) list.push(kneeFriendly);
    if (c.hand !== "none") list.push(handRest(c.hand));
  }
  if (c.back) list.push(backRest);
  if (c.lowEnergy) list.push(lowEnergyNote);
  return list;
}
export const heavySorenessNote = "You were pretty sore last time, so one set fewer today.";
export const sessionStopped = "No problem. Nothing is saved for today. Come back whenever you're ready.";

/** FB-045: "Next time" at the finish. */
export const loadReason: Record<Reason, string> = {
  up: "You're ready for more, so the weight goes up a little.",
  pain: "Easing the weight so it feels good.",
  weak: "Easing the weight so the form stays good.",
  once_more: "One more session like this and the weight goes up.",
  hard: "Same weight. It goes up once you have 2 reps left on every set.",
  needs_answer: "Same weight. Tap how many reps you had left, and it can go up.",
  held: "Same weight. Today wasn't a day to add more.",
  calibrating: "Still finding the right weight.",
  keep: "Same weight. A rep or two more moves it closer to going up.",
};
/** Carries count seconds. */
export const loadReasonTimed: Partial<Record<Reason, string>> = {
  keep: "Same weight. A few more seconds moves it closer to going up.",
};
/** What "Next time" says about a move whose weight the app doesn't set. */
export const stayedManual = "Same as today.";

/** FB-017: the line under "Last time" on an exercise card. */
export const guideCopy: Record<GuideReason, string> = {
  first: "First time on this one. Today finds the right weight.",
  calibrating: "Still finding the right weight.",
  up: "You were ready for more, so it's up. Fewer reps is normal.",
  heavier: "Heavier than last time. Fewer reps is normal.",
  eased: "Eased so the form stays good.",
  hold_back: "Same weight today, your back comes first.",
  held: "No need to add more today.",
  once_more: "Do that once more and the weight goes up.",
  hard: "Same weight until you finish with 2 reps left.",
  needs_answer: "Tap your reps left today, so the weight can go up.",
  same: "More reps first, then more weight.",
  history: "",
};

/** FB-045: after a set, when the weight of the next set changes. */
export const calibrationMove = {
  up: "That looked easy. A bit more weight for the next set.",
  down: "A bit heavy. Easing the weight for the next set.",
  keep: "Good weight. Keep going.",
} as const;
/** The same, when the person set the weight: only a hint, their number stays. */
export const ownWeightHint = {
  up: "That looked easy. Tap + if you want more.",
  down: "A bit heavy? Tap − to ease it.",
} as const;

/** FB-045: the goal next to the number of sets. */
export const goalText = (g: { each: number[] } | { atLeast: number }, unit: "reps" | "sec") =>
  "each" in g ? `goal ${g.each.join(", ")} ${unit}` : `goal ${g.atLeast} ${unit} or more`;

// Gym adaptation (cp04).
/** FB-019: bars weigh 10 to 20 kg, so the number has to say what it counts. */
export const barIncluded = "Weight includes the bar.";
/** Smith machine bars weigh anything from a few kilos to a full bar, and it is rarely written on them (FB-044). */
export const platesOnly = "Count the plates on both sides, not the bar.";
/** The chip on every move that isn't back-safe. */
export const notBackSafe = "Not safe for back pain";

export const swapCopy = {
  painNote: "If it's sharp pain, stop this exercise instead.",
  noOffersInGroup: "Nothing else fits for this muscle group today. Pick another group, or skip this one.",
  permanentOffer: "This machine hasn't turned up two times now. Swap it for good? You can undo it in your profile.",
  noOffers: "No other option fits today. It's fine to skip this one.",
  noMachines: "No other machine fits this one.",
  retryMachine: "Try finding it again",
  machineQuestion: "Is the machine here?",
};
