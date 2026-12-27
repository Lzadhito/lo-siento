import type { BodyPart } from "../domain/classes/classes";

// FB-026: classes and sports a person can log as a day's workout. Names only, no exercises (CLAUDE.md rule 5).
// The preset body parts are assumptions waiting for the app owner's sign-off (docs/LAUNCH.md); the person can change them on every log.
export const OTHER_CLASS = "other";

export type ClassType = { id: string; name: string; parts: BodyPart[] };

export const classTypes: ClassType[] = [
  // FB-056: sports, first because they are what most people pick.
  { id: "padel", name: "Padel", parts: ["full"] },
  { id: "tennis", name: "Tennis", parts: ["full"] },
  { id: "badminton", name: "Badminton", parts: ["full"] },
  { id: "running", name: "Running", parts: ["legs"] },
  { id: "swimming", name: "Swimming", parts: ["full"] },
  { id: "football", name: "Football", parts: ["legs"] },
  { id: "basketball", name: "Basketball", parts: ["full"] },
  { id: "muay_thai", name: "Muay Thai", parts: ["full"] },
  { id: "boxing", name: "Boxing", parts: ["full"] },
  { id: "yoga", name: "Yoga", parts: ["core"] },
  { id: "pilates", name: "Pilates", parts: ["core"] },
  { id: "spin", name: "Spin", parts: ["legs"] },
  { id: "hiit", name: "HIIT", parts: ["full"] },
  { id: "dance", name: "Dance", parts: ["full"] },
  { id: OTHER_CLASS, name: "Other", parts: [] },
];

/** FB-048: easy cardio logged as a walk. Stored with the classes, but never offered as one. `photo` is the exercise whose picture it shows. */
export const moveTypes = [
  { id: "walk", name: "Walk", photo: "flat_walk" },
  { id: "bike", name: "Bike", photo: "bike_warmup" },
  { id: "elliptical", name: "Elliptical", photo: "elliptical" },
] as const;
export const findMove = (id: string | null | undefined) => moveTypes.find((m) => m.id === id);

export const findClassType = (id: string | null | undefined) => classTypes.find((c) => c.id === id);

/** What to call a logged class: its type, or the person's own name for "Other". */
export const classNameOf = (c: { class_type: string; custom_name: string | null }) =>
  (c.class_type === OTHER_CLASS ? c.custom_name : (findClassType(c.class_type) ?? findMove(c.class_type))?.name) || "Activity";

/** FB-056: what today's session can be, in the order of the picker on Today. Everything but the gym workout is a move or a class type above. */
export const WORKOUT = "workout";
const order = ["walk", "padel", "tennis", "badminton", "running", "bike", "swimming", "football", "basketball", "elliptical", "muay_thai", "boxing", "yoga", "pilates", "spin", "hiit", "dance", OTHER_CLASS];
export const activities: { id: string; name: string }[] = [
  { id: WORKOUT, name: "Workout" },
  ...order.map((id) => ({ id, name: (findMove(id) ?? findClassType(id))!.name })),
];
