import { expect, test } from "vitest";
import { dayName, inviteDays, inviteKey, invitesToMe, newInviteAnswers, partsLeft, plans, type TrainInvite } from "./invite";

const now = new Date("2026-12-20T05:00:00Z"); // Sunday noon in Jakarta
const friends = new Set(["bo", "cy"]);
const inv = (id: string, over: Partial<TrainInvite> = {}): TrainInvite => ({ id, user_id: "bo", mine: false, kind: "gym", day: "2026-12-22", part: "morning", answer: null, ...over });

test("a week of days from the Jakarta today, each with its own name", () => {
  const late = new Date("2026-12-20T18:00:00Z"); // already Monday the 21st in Jakarta
  expect(inviteDays(late)[0]).toBe("2026-12-21");
  const names = inviteDays(now).map((d) => dayName(d, now));
  expect(names).toEqual(["Today", "Tomorrow", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
});

test("today only offers what is left of it", () => {
  expect(partsLeft("2026-12-20", now)).toEqual(["afternoon", "evening"]);
  expect(partsLeft("2026-12-20", new Date("2026-12-20T13:00:00Z"))).toEqual(["evening"]);
  expect(partsLeft("2026-12-21", now)).toEqual(["morning", "afternoon", "evening"]);
});

test("open invites, plans and new answers, soonest first, only from friends and never past days", () => {
  const all = [
    inv("later", { day: "2026-12-23" }), inv("soon", { part: "evening" }), inv("gone", { day: "2026-12-19" }), inv("stranger", { user_id: "zed" }),
    inv("yes", { answer: "in" }), inv("no", { answer: "next" }), inv("sent", { mine: true, day: "2026-12-21" }), inv("sent-no", { mine: true, answer: "next", user_id: "cy", day: "2026-12-24" }),
  ];
  expect(invitesToMe(all, friends, now).map((i) => i.id)).toEqual(["soon", "later"]);
  expect(plans(all, friends, now).map((i) => i.id)).toEqual(["sent", "yes", "sent-no"]);
  expect(newInviteAnswers(all, friends, [], now).map((i) => i.id)).toEqual(["sent-no"]);
  expect(newInviteAnswers(all, friends, [inviteKey(all[7]!)], now)).toEqual([]);
});
