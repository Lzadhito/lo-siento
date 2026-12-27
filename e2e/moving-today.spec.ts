import { expect, test } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";
import { at, fits, friendsTab, phone, profile, shot, stamps } from "./twoPhones";

// FB-049 step 2: a question asked offline, one-tap answer, and a Together day for both.
test("Moving today? is answered with one tap, and training the same day is celebrated on both phones", async ({ browser, baseURL }) => {
  const server = new FakeSupabase();
  server.friends = true;
  const sharing = { share_with_friends: true, share_classes_with_friends: true };
  const today = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  server.tables.set("profiles", new Map([
    ["p1", profile("p1", server.user.id, "Sam", sharing)],
    ["p2", profile("p2", server.other.id, "Bo", { ...sharing, avatar: "panda" })],
  ]));
  const sam = await phone(browser, baseURL, server, server.user);
  const bo = await phone(browser, baseURL, server, server.other);

  // Sam asks without signal; it leaves the phone once it is back online.
  await friendsTab(sam).click();
  await sam.getByRole("link", { name: "People" }).click();
  await shot(sam, "6-friends-ask");
  await sam.context().setOffline(true);
  await sam.getByRole("button", { name: "Ask Bo: moving today?" }).click();
  await fits(sam);
  await shot(sam, "7-ask-kinds");
  await sam.getByRole("button", { name: "Walk" }).click();
  await expect(sam.getByText("Asked today")).toBeVisible();
  expect(server.rows("pokes")).toHaveLength(0);
  await sam.context().setOffline(false);
  await expect.poll(() => server.rows("pokes").map((p) => [p.from_user, p.to_user, p.kind, p.day])).toEqual([[server.user.id, server.other.id, "walk", today]]);

  // Bo sees it on Home, with the dot on Friends, and answers.
  await bo.reload();
  await expect(bo.getByText("Walk today?")).toBeVisible();
  await expect(friendsTab(bo)).toHaveAccessibleName(/someone is waiting/);
  await fits(bo);
  await shot(bo, "8-home-question");
  await bo.getByRole("button", { name: "I'm in" }).click();
  await expect(bo.getByText("You told Sam: I'm in 💪")).toBeVisible();
  await expect.poll(() => server.rows("pokes")[0]!.answer).toBe("in");

  // Sam sees the answer on Home, once.
  await sam.goto("/");
  await expect(sam.getByText("Bo: I'm in 💪")).toBeVisible();
  await shot(sam, "9-home-answer");
  await sam.getByRole("button", { name: "Got it" }).click();
  await expect(sam.getByText("Bo: I'm in 💪")).toBeHidden();

  // Bo already took a class today. Sam logs a walk, and both get the Together day.
  server.tables.set("class_logs", new Map([["c1", { ...stamps, id: "c1", user_id: server.other.id, done_on: today, done_at: at, class_type: "spin", custom_name: null, body_parts: ["legs"], duration_min: 45, effort: "hard", note: null }]]));
  await sam.goto("/walk");
  await sam.getByRole("button", { name: "Already done? Log it" }).click();
  await sam.getByRole("button", { name: "Save", exact: true }).click();
  const moment = sam.getByRole("dialog", { name: "Reward moment" });
  await expect(moment.getByText("Together day with Bo")).toBeVisible();
  await fits(sam);
  await shot(sam, "10-together-day");
  await moment.getByRole("button", { name: "Nice!" }).click();
  await sam.reload();
  await expect(friendsTab(sam)).toBeVisible();
  await expect(moment).toHaveCount(0);

  await bo.reload();
  await expect(bo.getByRole("dialog", { name: "Reward moment" }).getByText("Together day with Sam")).toBeVisible();
  await sam.context().close();
  await bo.context().close();
});
