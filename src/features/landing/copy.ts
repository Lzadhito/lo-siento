// Landing copy. English, casual, short. No judgment words (CLAUDE.md rule 3). Names are made up.

export const title = "Side Quest";
export const pitch = "Level up in real life. Bring your friends.";
export const start = "Start your quest";
export const signIn = "Have an account? Sign in";
export const free = "No account needed to start.";

export const levels = {
  title: "Watch yourself level up",
  line: "Your muscles get levels. Lift a bit more, reach the next one.",
  keep: "Levels never go down.",
  groups: [["Legs", 4], ["Glutes", 3], ["Back", 3], ["Chest", 2], ["Shoulders", 2], ["Arms", 1]] as const,
};
export const quests = { title: "Any move counts", line: "Gym, a sport, or just a walk." };
export const feed = {
  title: "See your friends move",
  line: "Workouts, new levels, days trained together. Tap to high five.",
  highFive: "✋ High five",
  sent: "✋ Sent",
  items: [
    { who: ["bear"], sky: "blue", title: "Sam finished a workout", line: "18 sets · 2 h ago" },
    { who: ["cat"], sky: "purple", title: "Maya's legs reached level 4", line: "Yesterday" },
    { who: ["bunny", "duck"], sky: "peach", title: "Dina and Leo trained together", line: "2 days ago" },
    { who: ["koala"], sky: "blue", title: "Ayu finished a walk", line: "2 days ago" },
  ] as const,
};
export const poke = { title: "Friend gone quiet? Poke!", line: "A tap says: come move with me.", card: "Rio has been quiet for 5 days", button: "👉 Poke Rio", done: "👉 Poked!" };
export const invite = { title: "Train together", line: "Pick a friend, a day, and go.", card: "Gym with Dina", when: "Thursday evening", answer: "Dina's in" };
export const race = {
  title: "Race to the castle",
  line: "Pick a rival and a goal you both like.",
  alt: "You are just ahead of Maya on the road to the castle",
  card: "First to 5 workouts",
  runners: [{ avatar: "fox", name: "You", done: 3 }, { avatar: "cat", name: "Maya", done: 2 }] as const,
  goal: 5,
};
export const privacy = "You choose what friends see.";
export const crowns = { title: "Earn your first crown", line: "It takes 1 workout." };
export const install = { title: "Keep it on your phone", android: "Android: browser menu, then Add to Home screen", iphone: "iPhone: Share, then Add to Home Screen" };
export const safety = "For healthy adults. Not medical advice. Pain, an injury, pregnancy or a health condition? Ask a doctor first.";
export const footer = { by: "Side Quest is made by", mark: "lzadhito", more: "Also from lzadhito", rights: (year: number) => `© ${year} lzadhito. All rights reserved.` };
