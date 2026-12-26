import { describe, expect, test } from "vitest";
import { ANSWER_LABELS, answerPayload, askPayload, friendPayload, isGone, partnerPayload, QUESTIONS, reminderPayload } from "./push";

const banned = /\b(fail|failed|debt|missed|lazy|behind|lost|streak|should have|don't forget)\b/i;

describe("push copy (FB-007, FB-008)", () => {
  test("reminder is calm and opens home", () => {
    const p = reminderPayload();
    expect(`${p.title} ${p.body}`).not.toMatch(banned);
    expect(p.url).toBe("/");
  });
  test("partner push carries only the name", () => {
    const p = partnerPayload("Ann");
    expect(p.title).toBe("Ann is working out");
    expect(`${p.title} ${p.body}`).not.toMatch(banned);
    expect(`${p.title} ${p.body}`).not.toMatch(/kg|kcal|weight|food/i);
    expect(partnerPayload("  ").title).toBe("Your partner is working out");
  });
  test("gone subscriptions", () => {
    expect(isGone(410)).toBe(true);
    expect(isGone(404)).toBe(true);
    expect(isGone(500)).toBe(false);
  });
});

describe("friend push copy (F42)", () => {
  const pokeBanned = /\b(lazy|skip|skipped|missing|missed|excuse|fail|failed|days|weeks|ago|since|behind|streak)\b/i;
  test("friend push carries only the name and opens Friends", () => {
    const p = friendPayload("Cy");
    expect(p.title).toBe("Cy is working out");
    expect(p.url).toBe("/friends");
    expect(`${p.title} ${p.body}`).not.toMatch(/kg|kcal|weight|food/i);
    expect(friendPayload("").title).toBe("A friend is working out");
  });
  test("questions and answers are fixed words, never guilt or time away", () => {
    for (const line of [...Object.values(QUESTIONS), ...Object.values(ANSWER_LABELS), askPayload("Cy", "gym").body, answerPayload("Cy", "in").body]) {
      expect(line).not.toMatch(pokeBanned);
      expect(line).not.toMatch(banned);
      expect(line).not.toMatch(/\d/);
    }
    expect([askPayload("Cy", "walk").title, askPayload("", null).title, answerPayload("Cy", "in").title]).toEqual(["Cy: Walk today?", "A friend: Moving today?", "Cy: I'm in 💪"]);
  });
});
