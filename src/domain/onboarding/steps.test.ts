import { describe, expect, test } from "vitest";
import { finishAnswers, nextStep, prevStep, progressOf, resumeStep, STEPS, stepErrors, type Answers } from "./steps";

describe("step order", () => {
  test("eleven steps in the agreed order", () => {
    expect(STEPS.map((s) => s.id)).toEqual(["welcome", "name", "sex", "birth_year", "body", "check", "week", "level", "reminders", "treat", "done"]);
  });

  test("next and previous walk the list and stop at the ends", () => {
    expect(nextStep("welcome")).toBe("name");
    expect(nextStep("treat")).toBe("done");
    expect(nextStep("done")).toBe("done");
    expect(prevStep("birth_year")).toBe("sex");
    expect(prevStep("welcome")).toBe("welcome");
  });

  test("only reminders and the treat can be skipped", () => {
    expect(STEPS.filter((s) => s.skippable).map((s) => s.id)).toEqual(["reminders", "treat"]);
  });

  test("progress counts the questions between Welcome and Done", () => {
    expect(progressOf("welcome")).toEqual({ at: 0, of: 9 });
    expect(progressOf("name")).toEqual({ at: 1, of: 9 });
    expect(progressOf("treat")).toEqual({ at: 9, of: 9 });
    expect(progressOf("done")).toEqual({ at: 9, of: 9 });
  });
});

describe("resume", () => {
  test("goes back to the saved step", () => {
    expect(resumeStep({ step: "week", answers: {} })).toBe("week");
  });

  test("an unknown or missing draft starts at Welcome", () => {
    expect(resumeStep(null)).toBe("welcome");
    expect(resumeStep({ step: "nope" as never, answers: {} })).toBe("welcome");
  });
});

describe("errors per step", () => {
  const issues = [
    { path: ["display_name"], message: "Add a name" },
    { path: ["height_cm"], message: "Check your height" },
    { path: ["weight_kg"], message: "Add your weight" },
    { path: ["sessions_per_week"], message: "At least 1 a week" },
  ];

  test("a step only sees its own fields", () => {
    expect(stepErrors("name", issues)).toEqual({ display_name: "Add a name" });
    expect(stepErrors("body", issues)).toEqual({ height_cm: "Check your height", weight_kg: "Add your weight" });
    expect(stepErrors("sex", issues)).toEqual({});
  });

  test("the week step maps the session count to the days", () => {
    expect(stepErrors("week", issues)).toEqual({ days: "Pick at least one day" });
  });

  test("steps with no profile fields never block", () => {
    for (const id of ["welcome", "check", "reminders", "treat", "done"] as const) expect(stepErrors(id, issues)).toEqual({});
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

  test("skipped reminders and an empty draft give safe defaults", () => {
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
