// FB-007 / FB-008. Calm and plain (CLAUDE.md rule 3): no guilt, no "missed", no streaks.
export const intro = "Off until you turn them on. You pick each one.";
export const needsAccount = "Sign in (Account and sync above) to use notifications.";
export const unsupported = "This phone can't show notifications from Lo Siento yet. On iPhone, add Lo Siento to your Home Screen first, then open it from there.";
export const notConfigured = "Notifications aren't set up on the server yet.";
export const denied = "Notifications are blocked for Lo Siento. You can allow them in your phone's settings.";
export const offline = "Needs a connection. Try again when you have signal.";
export const remindHint = "Only on days in your week plan, and not if you've already started that day.";
export const tellHint = "Your partner only hears it if they turned it on too. Just your name, nothing else.";
export const tellNeedsSharing = "Works while \"Share my progress\" is on, and only if your partner turned it on too.";
export const hearHint = "Only if your partner turned on telling you.";
/** Onboarding: a reminder picked before signing in, offered once signed in. */
export const pendingTitle = (time: string) => `You asked for reminders at ${time}. Turn them on?`;
