import { expect, test } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";
import { at, fits, friendsTab, phone, profile, shot, stamps } from "./twoPhones";

// FB-049: two accounts, two phones.

test("a class gets a high five sent offline, answered with one tap, and both see the clap once", async ({ browser, baseURL }) => {
  const server = new FakeSupabase();
  server.friends = true;
  server.tables.set("profiles", new Map([
    ["p1", profile("p1", server.user.id, "Sam", { share_with_friends: true })],
    ["p2", profile("p2", server.other.id, "Bo", { avatar: "panda" })],
  ]));
  server.tables.set("class_logs", new Map([["c1", { ...stamps, id: "c1", user_id: server.user.id, done_on: at.slice(0, 10), done_at: at, class_type: "spin", custom_name: null, body_parts: ["legs"], duration_min: 45, effort: "hard", note: null }]]));

  // Sam shared sessions before this change, so the class stays private until the one-time yes.
  const bo = await phone(browser, baseURL, server, server.other);
  await expect(bo.getByLabel("Calendar")).toBeVisible();
  await expect(bo.getByText("Sam finished an activity")).toHaveCount(0);

  const sam = await phone(browser, baseURL, server, server.user);
  await friendsTab(sam).click();
  await expect(sam.getByText("Show friends your walks, sports and classes too?")).toBeVisible();
  await shot(sam, "1-ask-classes");
  await sam.getByRole("button", { name: "Yes", exact: true }).click();
  await expect(sam.getByText("Show friends your walks, sports and classes too?")).toBeHidden(); // saved on the phone
  await sam.reload();
  await expect.poll(() => server.rows("profiles").find((p) => p.id === "p1")?.share_classes_with_friends).toBe(true);

  // Bo sees it on Home and high fives without signal. It goes out once the phone is back online.
  await bo.reload();
  await expect(bo.getByText("Sam finished an activity")).toBeVisible();
  await fits(bo);
  await shot(bo, "2-home-high-five");
  await bo.context().setOffline(true);
  await bo.getByRole("button", { name: "High five" }).click();
  await expect(bo.getByText("Cheer sent to Sam")).toBeVisible();
  expect(server.rows("reactions")).toHaveLength(0);
  await bo.context().setOffline(false);
  await expect.poll(() => server.rows("reactions").map((r) => [r.from_user, r.to_user, r.session_id, r.emoji])).toEqual([[server.other.id, server.user.id, "c1", "✋"]]);

  // Sam gets a dot on the tab and the card on Home. Opening Friends clears the dot.
  await sam.goto("/");
  await expect(sam.getByText("Bo high fived you")).toBeVisible();
  await expect(friendsTab(sam)).toHaveAccessibleName(/someone is waiting/);
  await fits(sam);
  await shot(sam, "3-home-answer");
  await friendsTab(sam).click();
  await expect(sam.getByRole("button", { name: "High five back Bo" })).toBeVisible();
  await fits(sam);
  await shot(sam, "4-friends-tab");
  await sam.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Journey" }).click();
  await expect(friendsTab(sam)).toHaveAccessibleName("Friends");
  await friendsTab(sam).click();
  await sam.getByRole("button", { name: "High five back Bo" }).click();
  await expect(sam.getByText("High five with Bo!")).toBeVisible();
  await expect.poll(() => server.rows("reactions").length).toBe(2);

  // Bo sees the same clap once.
  await bo.reload();
  await expect(bo.getByText("High five with Sam!")).toBeVisible();
  await shot(bo, "5-clap");
  await bo.getByRole("button", { name: "Nice!" }).click();
  await expect(bo.getByText("High five with Sam!")).toBeHidden();
  await bo.reload();
  await expect(bo.getByLabel("Calendar")).toBeVisible();
  await expect(bo.getByText("High five with Sam!")).toHaveCount(0);
  await bo.context().close();
  await sam.context().close();
});
