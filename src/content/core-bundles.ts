import { sessionOrder } from "./programs";

/**
 * FB-064: ready-made core sections to swap between. Source: docs/CONTENT.md "Core bundles".
 * `lead` is the move a bundle is named after: when it can't be done today, the bundle isn't offered.
 */
export type CoreBundle = { id: string; name: string; lead: string; exercise_ids: string[] };

/** The first one is the default, in every session until the person swaps it. */
export const coreBundles: CoreBundle[] = [
  { id: "core_big_3", name: "Back-friendly", lead: "curl_up", exercise_ids: sessionOrder.core.exercise_ids },
  { id: "core_hang", name: "Hang + leg raise", lead: "hanging_knee_raise", exercise_ids: ["dead_hang", "hanging_knee_raise", "dead_bug"] },
  { id: "core_plank", name: "Planks", lead: "plank", exercise_ids: ["plank", "side_plank", "dead_bug"] },
  { id: "core_ab_wheel", name: "Ab wheel", lead: "ab_wheel", exercise_ids: ["ab_wheel", "side_plank", "bird_dog"] },
];
