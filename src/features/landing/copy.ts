// Landing copy. English, casual, short. No judgment words (CLAUDE.md rule 3). Names are made up.

export const title = "Side Quest";
export const pitch = "Lift a bit more. Bring your friends.";
export const start = "Start your quest";
export const signIn = "Have an account? Sign in";
export const free = "No account needed to start.";

export const lifts = {
  title: "Watch your weights go up",
  line: "Every muscle shows its lift. Add a bit, reach the next one.",
  keep: "Your best stays yours.",
  groups: [["Legs", 55], ["Glutes", 40], ["Back", 30], ["Chest", 20], ["Shoulders", 12.5], ["Arms", 15]] as const,
};
export const quests = { title: "Any move counts", line: "Gym, a sport, or just a walk." };
export const feed = { title: "See your friends move", line: "Workouts, new lifts, days trained together. Tap to high five." };
export const poke = { title: "Friend gone quiet? Poke!", line: "A tap says: come move with me." };
export const invite = { title: "Train together", line: "Pick a friend, a day, and go.", card: "Gym with Dina", when: "Thursday evening", answer: "Dina's in" };
export const race = { title: "Race to the castle", line: "Pick a friend and a goal you both like.", card: "First to 5 workouts" };
export const privacy = "You choose what friends see.";
export const crowns = { title: "Earn your first crown", line: "It takes 1 workout." };
export const install = { title: "Keep it on your phone", android: "Android: browser menu, then Add to Home screen", iphone: "iPhone: Share, then Add to Home Screen" };
export const safety = "For healthy adults. Not medical advice. Pain, an injury, pregnancy or a health condition? Ask a doctor first.";
export const footer = { by: "Side Quest is made by", mark: "lzadhito", more: "Also from lzadhito", rights: (year: number) => `© ${year} lzadhito. All rights reserved.` };
