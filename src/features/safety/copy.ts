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

export const loadReason: Record<Reason, string> = {
  up: "Felt strong, so the weight goes up a little next time.",
  pain: "Easing the weight so it feels good. Swap options come later.",
  weak: "Easing the weight so the form stays good.",
  keep: "Same weight next time.",
};

/** FB-017: the line under "Last time" on an exercise card. */
export const guideCopy: Record<GuideReason, string> = {
  first: "First time on this one. Today finds the right weight.",
  calibrating: "Still finding the right weight.",
  up: "Last time felt strong, so it's up. Aim for 10 again.",
  heavier: "Heavier than last time. Start at 10.",
  eased: "Eased so the form stays good.",
  hold_back: "Same weight today, your back comes first.",
  no_rir: "Same weight. Tap + if it felt easy.",
  same: "12 reps on every set with 2 left moves it up.",
  history: "",
};

/** What "Next time" says about a weight that stays. */
export const stayedNote = {
  auto: "Same weight. 12 reps on every set with 2 left moves it up.",
  calibrating: "Still finding the right weight.",
  manual: "Same as today.",
} as const;

export const calibrationMove = {
  up: "That looked easy. A bit more weight for the next set.",
  down: "A bit heavy. Easing the weight for the next set.",
  keep: "Good weight. Keep going.",
} as const;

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
