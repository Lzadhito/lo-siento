// FB-007 / FB-008. Calm and plain (CLAUDE.md rule 3): no guilt, no "missed", no streaks.
export const intro = "Off until you turn them on. You pick each one.";
export const needsAccount = "Sign in (Account and sync above) to use notifications.";
export const unsupported = "This phone can't show notifications from Side Quest yet. On iPhone, add Side Quest to your Home Screen first, then open it from there.";
export const notConfigured = "Notifications aren't set up on the server yet.";
export const denied = "Notifications are blocked for Side Quest. You can allow them in your phone's settings.";
export const offline = "Needs a connection. Try again when you have signal.";
export const remindHint = "Only on the days you pick, and not if you've already started that day.";
export const remindDays = "Remind me on";
export const noDays = "Pick at least one day to get reminders.";
export const tellHint = "Friends only hear it if they turned it on too. Just your name, nothing else.";
export const tellNeedsSharing = "Works while \"Friends can see my sessions\" is on, and only for friends who turned it on too.";
export const hearHint = "When a friend starts a session, asks if you're moving, answers you or high fives you. Two a day at most.";
/** Onboarding: a reminder picked before signing in, offered once signed in. */
export const pendingTitle = (time: string) => `You asked for reminders at ${time}. Turn them on?`;
