import { describe, expect, test } from "vitest";
import { answerErrors, finishAnswers, withLevel, type Answers } from "./answers";

describe("errors", () => {
  test("first message per question, and the session count points at the days", () => {
    const issues = [
      { path: ["display_name"], message: "Add a name" },
      { path: ["height_cm"], message: "Check your height" },
      { path: ["height_cm"], message: "Second message" },
      { path: ["sessions_per_week"], message: "At least 1 a week" },
    ];
    expect(answerErrors(issues)).toEqual({ display_name: "Add a name", height_cm: "Check your height", days: "Pick at least one day" });
  });

  test("a missing level is not asked for while sex is missing too", () => {
    const level = { path: ["level"], message: "Pick a level" };
    expect(answerErrors([{ path: ["sex"], message: "Pick one" }, level])).toEqual({ sex: "Pick one" });
    expect(answerErrors([level])).toEqual({ level: "Pick a level" });
  });
});

describe("level", () => {
  test("follows the recommendation until one is picked", () => {
    expect(withLevel({})).toEqual({});
    expect(withLevel({ sex: "F" }).level).toBe("starting");
    expect(withLevel({ sex: "M" }).level).toBe("steady");
    expect(withLevel({ sex: "F", level: "strong" }).level).toBe("strong");
  });
});

describe("finishing", () => {
  const answers: Answers = {
    display_name: "Budi",
    sex: "F",
    pregnant: true,
    birth_year: 1990,
    height_cm: 160,
    weight_kg: 60,
    old_back: true,
    old_knee: false,
    days: [5, 0, 2],
    level: "steady",
    remind_hour: 19,
  };

  test("day count becomes sessions per week and days are sorted", () => {
    const r = finishAnswers(answers);
    expect(r.profile.sessions_per_week).toBe(3);
    expect(r.days).toEqual([0, 2, 5]);
  });

  test("profile input carries every answer, sharing stays off", () => {
    const r = finishAnswers(answers);
    expect(r.profile).toMatchObject({
      display_name: "Budi",
      sex: "F",
      birth_year: 1990,
      height_cm: 160,
      weight_kg: 60,
      level: "steady",
      is_pregnant_or_breastfeeding: true,
      share_with_partner: false,
    });
  });

  test("screening flags and reminder hour come through", () => {
    const r = finishAnswers(answers);
    expect(r.screening).toEqual({ back: true, knee: false });
    expect(r.reminderHour).toBe(19);
  });

  test("no answers give safe defaults", () => {
    const r = finishAnswers({});
    expect(r.reminderHour).toBeNull();
    expect(r.screening).toEqual({ back: false, knee: false });
    expect(r.days).toEqual([]);
    expect(r.profile.sessions_per_week).toBeUndefined();
  });

  test("pregnant flag is dropped for a male profile", () => {
    expect(finishAnswers({ ...answers, sex: "M" }).profile.is_pregnant_or_breastfeeding).toBe(false);
  });
});
