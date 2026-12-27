import { expect, test } from "vitest";
import { activities, classTypes, moveTypes, WORKOUT } from "./index";

test("the picker on Today has every move and class type once, after Workout (FB-056)", () => {
  expect(activities[0]!.id).toBe(WORKOUT);
  expect(activities.slice(1).map((a) => a.id).sort()).toEqual([...moveTypes, ...classTypes].map((a) => a.id).sort());
});
