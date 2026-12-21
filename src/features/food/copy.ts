// Calm and plain (CLAUDE.md rule 3). No "cheat", "bad", "over budget" or red.

export const estimateNote = "Estimate, not medical advice.";
/** Guests: the AI estimate needs an account; saving without numbers still works. */
export const estimateNeedsAccount = "No numbers? It's saved now. Estimates need an account, so sign in when you like.";
export const pregnantNote = "No deficit while pregnant or breastfeeding. Check with your doctor what's right for you.";
/** FB-009: never names the reason as a label or a number (no "underweight"), never a medical claim. */
export const fuelNote: Record<"low_weight" | "fast_drop", string> = {
  low_weight: "No cut for now. Today's number is what your body uses, so training stays well fueled.",
  fast_drop: "Your weight has been coming down quicker than planned, so no cut for now. Today's number is what your body uses.",
};
export const fuelDoctor = "Not sure what's right for you? A doctor can help.";
export const pendingNote = (n: number) => (n === 1 ? "1 entry is waiting for an estimate." : `${n} entries are waiting for an estimate.`);
export const pendingItem = "Waiting for an estimate";
export const ideasTitle = "Ideas for the rest of today";
export const tomorrowNormal = "Tomorrow is a normal day.";
export const lightestTitle = "If you're still hungry, the lightest pick";
export const unverifiedBadge = "estimate";
export const emptyToday = "Nothing logged yet today.";
export const weightIntro = "Weekly averages, so one day doesn't count for much.";
export const placeLabels: Record<string, string> = {
  warteg: "Warteg",
  minimarket: "Minimarket",
  kaki_lima: "Street food",
  padang: "Padang",
  ojol: "Ojol",
  rumah: "Home",
};
export const priceNote = "Prices are rough guesses.";
export const homeMenuIntro = "One dish for the whole family. Everyone takes their own portion.";
export const lowEnergy = {
  title: "Feeling low on energy?",
  eatOrRest: "Your last two sessions felt harder, and you've been eating light. A small snack before training, or a rest day, can help.",
  ask: "Your last two sessions felt harder. How has eating been lately?",
  ideas: "Cheap ideas before training",
  dismiss: "Got it",
};
export const aiBadge = "AI estimate";
export const aiCorrectedBadge = "fixed by you";
/** FB-028 amount step after picking a searched food. */
export const usualAmount = (portion: string | null, usual: number, unit: "g" | "servings") =>
  unit === "g" ? `Usual: ${portion ? `${portion}, ` : ""}${usual} g` : "Usual: 1 serving, as you saved it";
export const amountHint = (max: number, unit: "g" | "servings") => (unit === "g" ? `Type grams, up to ${max}.` : `Type servings, up to ${max}.`);
