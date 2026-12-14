import type { Reason } from "../../domain/progression/progression";

// Calm and plain. No "failed", "debt", "streak" or "missed", and no red for a shortened or stopped session (CLAUDE.md rule 3).
// Safety wording is general guidance, not medical advice. Dito reads all of this before the dry run.

export const notMedicalAdvice = "This app gives general guidance. It isn't medical advice.";

export const dangerStop = {
  title: "Let's stop for today",
  body: "What you described is a sign to rest and get checked by a doctor before you train. That's a good call, and nothing is lost.",
};

export const kneeStop = "Your knee needs a rest day. Skipping the leg exercises today. Upper body and core are still on, and it's worth asking a doctor about it.";
export const kneeFriendly = "Knee mode is on: gentler warm-up, and we'll take it easy on the legs. Two pain-free sessions and it switches off.";
export const lowEnergyNote = "Low energy today. Same weights, one set fewer.";
export const heavySorenessNote = "You were pretty sore last time, so one set fewer today.";
export const sessionStopped = "No problem. Nothing is saved for today. Come back whenever you're ready.";

export const loadReason: Record<Reason, string> = {
  up: "Felt strong, so the weight goes up a little next time.",
  pain: "Easing the weight so it feels good. Swap options come later.",
  weak: "Easing the weight so the form stays good.",
  break: "Easing back in after a break.",
  keep: "Same weight next time.",
};

export const calibrationMove = {
  up: "That looked easy. A bit more weight for the next set.",
  down: "A bit heavy. Easing the weight for the next set.",
  keep: "Good weight. Keep going.",
} as const;
