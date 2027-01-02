import { describe, expect, test } from "vitest";
import { hasLogged, phoneProfileInAccount, signInPlan } from "./choice";

describe("signInPlan", () => {
  const phone = (logged: boolean) => ({ profileId: "p", logged });
  test("nothing on this phone: open the account", () => {
    expect(signInPlan(null, "a")).toBe("open");
    expect(signInPlan(null, null)).toBe("open");
  });
  test("a new account gets the phone's data", () => {
    expect(signInPlan(phone(true), null)).toBe("move");
    expect(signInPlan(phone(false), null)).toBe("move");
  });
  test("the same profile on both sides is not a choice", () => expect(signInPlan(phone(true), "p")).toBe("move"));
  test("both have data: ask, unless the phone only has setup answers", () => {
    expect(signInPlan(phone(true), "a")).toBe("ask");
    expect(signInPlan(phone(false), "a")).toBe("open");
  });
});

test("only rows a person logged count, and deleted ones don't", () => {
  expect(hasLogged({})).toBe(false);
  expect(hasLogged({ food_logs: [{ deleted_at: "x" }] })).toBe(false);
  expect(hasLogged({ food_logs: [{ deleted_at: "x" }, { deleted_at: null }] })).toBe(true);
  expect(hasLogged({ class_logs: [{ deleted_at: null }] })).toBe(true);
});

test("the phone's details go into the account's row; id, household and every sharing switch stay", () => {
  const account = { id: "a", user_id: "u", household_id: "h", display_name: "Old", weight_kg: 70, avatar: "fox", workout_package: "functional", side_quests: ["gym"], share_with_friends: false, created_at: "1", updated_at: "1" };
  const phone = { id: "p", user_id: null, household_id: null, display_name: "New", weight_kg: 76, share_with_friends: true, share_progress: true, created_at: "2", updated_at: "2" };
  expect(phoneProfileInAccount<{ id: string }>(phone, account, "3")).toEqual({
    id: "a", user_id: "u", household_id: "h", display_name: "New", weight_kg: 76, avatar: null, workout_package: null, custom_plan: null, side_quests: null, share_with_friends: false, created_at: "1", updated_at: "3",
  });
});
