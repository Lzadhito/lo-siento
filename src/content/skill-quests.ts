/**
 * FB-088: a skill quest is a real-life skill a person trains towards. Rules in docs/RULES.md "Skill quest", test loads in
 * docs/CONTENT.md "Skill quest tests". The id is saved on the person's row: never rename or remove one.
 */
export const SKILL_QUESTS = [
  {
    id: "carry-child",
    name: "Carry my child upstairs",
    short: "carry",
    done: "You can carry your child upstairs!",
    /** The quest's own steps: one per counted workout since it was picked. */
    steps: 12,
    /** ASSUMPTION, needs the owner's safety sign-off: kg in a backpack worn on the front, up one flight. */
    tests: [
      { at: 4, kg: 5 },
      { at: 8, kg: 8 },
      { at: 12, kg: 10 },
    ],
    /** Moves that build it: legs for the stairs, carries for the arms and trunk. */
    builds: ["leg_press", "goblet_squat", "bodyweight_box_squat", "db_step_up", "split_squat", "farmer_carry", "suitcase_carry"],
  },
] as const;

export type SkillQuest = (typeof SKILL_QUESTS)[number];

/** Shown greyed out in the picker; not built yet. */
export const SKILLS_LATER = [
  { id: "groceries", name: "All groceries in one trip" },
  { id: "sitting", name: "Sit all day, back feels good" },
  { id: "floors", name: "Climb 4 floors, no stop" },
] as const;

export const findSkillQuest = (id: string | null | undefined): SkillQuest | undefined => SKILL_QUESTS.find((q) => q.id === id);
