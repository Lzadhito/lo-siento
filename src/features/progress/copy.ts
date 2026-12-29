// Calm and plain (CLAUDE.md rule 3): weeks, never days; nothing is "lost" or "missed".

export const weekProgress = (count: number, target: number) => `${count} of ${target} this week`;
export const streak = (n: number) => (n === 0 ? "Your first complete week is close." : n === 1 ? "1 complete week" : `${n} weeks in a row`);
export const totalSessions = (n: number) => (n === 1 ? "1 workout so far" : `${n} workouts so far`);
export const shortOffer = "Short on time? 30-minute version";
export const freshStart = "New week. A 30-minute session is a great start.";
export const freshSports = "New week. Any quest is a great start.";
export const rewardReached = "You reached a milestone you set a reward for";
export const rewardIdeas = "Ideas, if you want them: workout gear, time for yourself, a date night or padel, something you've wanted, a reward to share.";
export const foodRewardNote = "Enjoy it. Maybe share it, and the next day is a normal day.";
export const baselineIntro = "Answer again later to see the change.";
export const baselineQuestions = {
  child: "Carrying a child or groceries",
  sleep: "Sleep",
  back: "Back during the day",
  stairs: "Climbing stairs",
} as const;
export const baselineScale = ["Hard", "Not easy", "OK", "Good", "Easy"];
export const easier = "easier than at the start";
export const harder = "harder than at the start";
export const same = "same as at the start";
/** "Session A", or a focus session's name (FB-024). */
export const sessionName = (s: { template: string; focus?: { name: string } | string | null }) =>
  s.focus ? (typeof s.focus === "string" ? s.focus : s.focus.name) : `Session ${s.template}`;
export const shareText = (name: string, exercises: number, sets: number) =>
  `${name} done: ${exercises} exercises, ${sets} sets. Side Quest`;

// FB-004: consistency over pushing hard. Short, casual, no guilt, no days or streaks.
export const steadyLines = [
  "Showing up beats going hard.",
  "Leave 2-3 reps in the tank. You'll be back next week.",
  "A calm session still counts.",
  "Easy enough to repeat is the goal.",
  "The weight goes up on its own when you keep coming.",
  "Short on energy? A short session is a real session.",
] as const;
export const steadyStart = "Start light. Coming back every week matters more than the weight.";

// FB-006: optional week plan. Looks forward only; never says anything about days that went by.
export const planOffer = "Plan your week? (optional)";
/** FB-058: no planned days this week. Names the next good day, or the days the person already tends to use. */
export const noPlanTitle = "No fixed days? That's fine.";
export const nextGoodDay = (inDays: number, dayName: string) =>
  inDays === 0 ? "Today is a good day for a workout." : `${inDays === 1 ? "Tomorrow" : dayName} is a good day for your next workout, after some rest.`;
export const ownDays = (days: string) => `You often train on ${days}. Make it your plan this week?`;
export const useOwnDays = "Use these days";
export const planHeader = "This week's plan";
export const planToday = "Today's on your plan";
export const planHint = (target: number) => `Pick the days that look free. Aiming for ${target}, but any day you go counts.`;
export const planDays = (...names: string[]) => (names.length === 0 ? "Plans change. Any day still works." : names.join(" · "));

// FB-023: Home calendar. Marks good news and plans only; a day without a session says nothing.
export const calendarDone = (n: number) => (n === 1 ? "Session done ✓" : `${n} sessions done ✓`);
export const calendarClass = "Activity done ✓";
export const calendarWalk = "Walk done ✓";
export const calendarPlanned = "On your plan";
export const calendarToday = "Today";
export const calendarLegendDone = "Done";
export const calendarLegendPlanned = "Plan";
export const startToday = "Start today's session";
export const resumeToday = "Resume session";
export const startFirst = "Start your first session";
/** FB-077: the first session or quest, by what the person came for. */
export const firstQuest = (gym: boolean, several: boolean) =>
  !gym ? "Your first quest is ready. Play, then log it here." : several ? "Your first quest is ready. Gym or sport, both count." : "Your first session is ready. Start with light weights, or pick a walk or a sport.";

// FB-023: Everyday strength is saved by the Start session button, only when all four are answered.
export const baselineDone = "All four in. They're saved when you start.";
export const quickCheckPartial = "Answer all four and they're saved when you start. Or skip it.";

// FB-050: weight per exercise. Says what was lifted; a lighter day is just a number.
export const liftsTitle = "Lifting progress";
export const liftsIntro = "The heaviest set of each workout.";
export const liftsEmpty = "Finish a workout and your weights show up here.";
export const liftsAll = "See all exercises";
export const liftsBack = "All exercises";
export const liftsOne = "First one logged. The line starts with your next workout.";
export const dayHint = "Tap or slide on the chart to see a day.";
export const liftsStats = { first: "Started at", now: "Last time", best: "Best" } as const;
export const liftsHistory = "Every workout";

// FB-053, FB-067: the picture to share.
export const shareOpen = "Share my progress";
export const shareWhen = "Which days";
export const shareRanges = { all: "All time", month: "This month", pick: "Pick dates" } as const;
export const shareFrom = "From";
export const shareTo = "To";
export const shareNothing = "No workouts in these dates.";
export const sharePicture = "Your picture";
export const shareSince = (day: string) => `Since ${day}`;
export const shareWorkouts = (n: number) => (n === 1 ? "workout" : "workouts");
export const shareRun = "weeks in a row";
export const shareMoving = "moving";
export const shareLifted = "kg lifted";
export const shareSquare = { month: null, days: "1 square = 1 day", weeks: "1 square = 1 week" } as const;
export const shareSend = "Share picture";
export const shareHow = "Pick Instagram, or any other app, in your phone's share menu.";
export const shareSave = "Save picture";
export const shareFailed = "Couldn't make the picture on this phone.";

// FB-075: strength levels. Only ever up, so there is nothing to say about a lighter day.
export const levelsTitle = "Strength levels";
export const levelsEmpty = "Finish a workout with weights and your levels show up here.";
export const levelsNew = "New strength levels";
export const level = (n: number) => `Level ${n}`;
export const levelNew = "New";
export const levelUp = (group: string, n: number) => `${group} level ${n}`;
export const levelNext = (what: string) => `Next: ${what}`;
export const levelBar = "To the next level";
export const levelOpen = (name: string, n: number) => `${name}, strength level ${n}. See the road`;
export const levelRoad = (name: string) => `${name}, the road ahead`;
export const levelHere = "You are here";
export const levelNextStop = "Next";
export const levelDone = "Done";
