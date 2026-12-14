// Calm and plain (CLAUDE.md rule 3). No "cheat", "bad", "over budget" or red.

export const estimateNote = "Estimate, not medical advice.";
export const pregnantNote = "No deficit while pregnant or breastfeeding. Check with your doctor what's right for you.";
export const pendingNote = (n: number) => (n === 1 ? "1 entry is waiting for an estimate." : `${n} entries are waiting for an estimate.`);
export const pendingItem = "Waiting for an estimate";
export const ideasTitle = "Ideas for the rest of today";
export const tomorrowNormal = "Tomorrow is a normal day.";
export const lightestTitle = "If you're still hungry, the lightest pick";
export const unverifiedBadge = "estimate";
export const emptyToday = "Nothing logged yet today.";
export const weightIntro = "Weekly averages, so one day doesn't count for much.";
