import { activities, findMove, WORKOUT } from "./class-types";

// FB-077: what a person comes here for: the gym, any number of sports, or both. Picked in onboarding, changed in Profile.
// Every one is an activity on Today, in this order everywhere.
const order = [WORKOUT, "padel", "tennis", "badminton", "running", "swimming", "football", "basketball", "walk", "bike", "muay_thai", "boxing", "yoga", "pilates", "spin", "hiit", "dance"];

export type SideQuest = { id: string; name: string };
export const sideQuests: SideQuest[] = order.map((id) => ({ id, name: id === WORKOUT ? "Gym" : activities.find((a) => a.id === id)!.name }));

/** The saved picks this version knows, in catalog order. A profile from before FB-077, or one with nothing we know, is a gym profile. */
export function questsOf(saved: readonly string[] | null | undefined): SideQuest[] {
  const known = sideQuests.filter((q) => saved?.includes(q.id));
  return known.length > 0 ? known : [sideQuests[0]!];
}

export const wantsGym = (saved: readonly string[] | null | undefined) => questsOf(saved).some((q) => q.id === WORKOUT);

/** Adds or removes one pick, in catalog order. */
export const toggleQuest = (saved: readonly string[], id: string): string[] =>
  order.filter((o) => (o === id ? !saved.includes(o) : saved.includes(o)));

/** Today's picker: the person's own picks first, then everything else. */
export function activitiesFor(saved: readonly string[] | null | undefined) {
  const mine = questsOf(saved).map((q) => activities.find((a) => a.id === q.id)!);
  return [...mine, ...activities.filter((a) => !mine.includes(a))];
}

/** What a pick's button on Home says. A walk or a ride has a timer to start; a sport is logged after playing. */
export function questAction(q: SideQuest): string {
  if (q.id === "walk") return "Start a walk";
  if (findMove(q.id)) return "Start a ride";
  return `Log ${["hiit", "muay_thai"].includes(q.id) ? q.name : q.name.toLowerCase()}`;
}
