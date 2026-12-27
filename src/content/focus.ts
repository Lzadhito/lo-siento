// FB-014: the muscles each movement pattern mostly works, shown as the title of an exercise card.
// Plain gym words, so a beginner knows what the exercise is for. Every pattern in exercises.ts and
// replacements.ts needs an entry (content test).
export const patternFocus: Record<string, string> = {
  squat: "Legs",
  hinge: "Glutes & hamstrings",
  knee_flexion: "Hamstrings",
  calf_raise: "Calves",
  horizontal_push: "Chest",
  vertical_push: "Shoulders",
  vertical_pull: "Back",
  horizontal_pull: "Upper back",
  carry: "Grip & core",
};
