import { describe, expect, test } from "vitest";
import { isGone, partnerPayload, reminderPayload } from "./push";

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
