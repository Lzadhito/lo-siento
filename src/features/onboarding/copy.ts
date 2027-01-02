// Onboarding copy. English, casual, short. No judgment words (CLAUDE.md rule 3), no partner talk.

export const title = "Your throne is waiting";
/** FB-076: the stops on the road. King or queen is never asked, so the words fit everyone. */
export const stops = { who: "Who goes there?", body: "Fit your armor", plan: "Plan your route", bag: "Pack your bag" };
export const throne = { alt: "An empty throne with a crown above it", firstCrown: "First crown: 1 workout" };
export const signIn = "Have an account? Sign in";
/** FB-057: new people can be found and share sessions with accepted friends, and this line is where they learn it. */
export const nickname = "People can find you by nickname. Friends you accept see your sessions. Change it in Profile.";
/** Why we ask for the numbers and sex: one line for all of them. */
export const why = "Sets your starting weights and daily calories.";
export const avatar = { label: "Your avatar", letter: "Use the first letter", hint: "You can change it later in Profile." };
export const quests = { label: "Your side quests", hint: "Start with just one if you like. Add more any time on Home." };
export const days = {
  label: "Training days (optional)",
  none: "No routine yet? Leave it empty. We'll start with 2 a week and suggest the next good day.",
  count: (n: number) => (n === 1 ? "1 workout a week." : `${n} workouts a week.`),
};
export const level = { label: "Your experience", steady: "Coming back matters more than the weight." };
export const reminder = {
  label: "Remind me at",
  off: "No reminder",
  needsDays: "Reminders come on your training days. Pick some here, or later on Home.",
  needsAccount: "Reminders start once you sign in. On iPhone, add Side Quest to your Home Screen too.",
};
/** Only the person sees their treat. */
export const treat = { label: "3rd workout treat", placeholder: "e.g. new socks", hint: "Both optional. Only you see your treat." };
export const go = "Let's go";
