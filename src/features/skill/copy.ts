// FB-088: short and kind. A test not passed yet just stays ahead: never "failed" or "missed" (CLAUDE.md rule 3).
export const pickTitle = "What do you want to be able to do?";
export const startHere = "Start here";
export const later = "Later";
export const start = "Start this quest";
export const homeAsk = "Pick a real-life skill";
export const homeAskNote = "Your workouts train it";
export const stepsOf = (at: number, of: number) => `${at} of ${of} steps`;
export const nextTest = (left: number) => (left === 0 ? "Small test ready!" : left === 1 ? "Next test: 1 more workout" : `Next test: ${left} more workouts`);
export const builds = (n: number, what: string) => (n === 1 ? `1 of these builds your ${what}` : `${n} of these build your ${what}`);
export const buildsMark = (what: string) => `Builds your ${what}`;

export const testTitle = "Small test";
export const testAsk = (kg: number) => `Carry ${kg} kg up one flight`;
export const testHow = (kg: number) => `Put ${kg} one-litre bottles in a backpack and wear it on your front. Go slowly, one hand on the rail.`;
export const skipIfHurts = "Back, knee or hand hurts? Skip it.";
export const notToday = "Something hurts today, so the test waits. It will be here.";
export const notWhilePregnant = "The test waits while you're pregnant or breastfeeding.";
export const tryTest = "Try the test";
export const did = "I did it";
export const nextTime = "Next time";

export const mySkill = "My skill";
export const daysUsed = (n: number) => (n === 1 ? "day you used it" : "days you used it");
export const useIt = "Used it today";
export const usedIt = "Used today ✓";
export const stopQuest = "Stop this quest";
