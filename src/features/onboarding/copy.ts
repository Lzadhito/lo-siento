// Onboarding copy. English, casual, short. No judgment words (CLAUDE.md rule 3), no partner talk.

export const welcome = {
  title: "Hey, welcome!",
  promise: "Your pocket gym coach. Short sessions, kind to your back, at your own pace.",
  time: "A few quick questions, about a minute.",
  start: "Let's set you up",
  signIn: "Have an account? Sign in",
};

export const name = { title: "What should we call you?", why: "People can find you by this name. Friends you accept see your sessions. Change it in Profile." };
export const sex = { title: "Your sex", why: "Sets your starting weights and your calorie target." };
export const birthYear = { title: "Birth year", why: "Age goes into your daily calorie target." };
export const body = { title: "Height and weight", why: "These set your daily calorie and protein target." };
export const check = { title: "Quick body check", why: "So we can take it easy where it matters. You can tick none." };
export const week = {
  title: "Your week",
  why: "Which days do you want to train? Change it any time.",
  count: (n: number) => (n === 0 ? "Tap the days that work for you." : n === 1 ? "1 session a week. Nice start." : `${n} sessions a week.`),
};
export const level = { title: "Where are you starting?" };
export const reminders = {
  title: "Want a reminder?",
  why: "A nudge on the days you picked, only if you haven't started yet.",
  toggle: "Remind me on my days",
  needsAccount: "Reminders turn on once you sign in, so we can reach your phone. On iPhone, add Side Quest to your Home Screen too.",
};
export const treat = {
  title: "Pick a treat for your 3rd workout",
  why: "Something you'd really like. Only you see it.",
  label: "My treat",
  placeholder: "e.g. foot massage, new socks",
};
export const done = {
  title: (n: string) => `You're all set, ${n}!`,
  body: "Your first session is ready. Start light, and come back when you can.",
  go: "Let's go",
};

export const next = "Next";
export const back = "Back";
export const skip = "Skip";
