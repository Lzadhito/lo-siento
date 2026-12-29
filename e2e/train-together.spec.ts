import { expect, test } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";
import { fits, friendsTab, phone, profile, shot } from "./twoPhones";

// FB-083: invite a friend for a day, they say yes, both see the plan, and it can be cancelled.
test("invite a friend to train, answered with one tap, and cancelled again", async ({ browser, baseURL }) => {
  const server = new FakeSupabase();
  server.friends = true;
  server.tables.set("profiles", new Map([
    ["p1", profile("p1", server.user.id, "Sam", { avatar: "fox" })],
    ["p2", profile("p2", server.other.id, "Bo", { avatar: "panda" })],
  ]));
  const sam = await phone(browser, baseURL, server, server.user);
  await friendsTab(sam).click();
  await sam.getByRole("link", { name: "Train together" }).click();
  await expect(sam.getByRole("button", { name: "Pick a friend" })).toBeDisabled();
  await sam.getByRole("button", { name: "Bo" }).click();
  await sam.getByRole("radio", { name: "Walk" }).click();
  await sam.getByRole("radio", { name: "Tomorrow" }).click();
  await sam.getByRole("radio", { name: "Evening" }).click();
  await fits(sam);
  await shot(sam, "1-invite");
  await sam.context().setOffline(true);
  await sam.getByRole("button", { name: "Invite Bo" }).click();
  await expect(sam.getByText("Needs a connection")).toBeVisible();
  await sam.context().setOffline(false);
  await sam.getByRole("button", { name: "Invite Bo" }).click();
  await expect(sam.getByText("Invited Bo")).toBeVisible();
  await expect(sam.getByText("Walk with Bo")).toBeVisible();

  // Bo gets it on Home and says yes.
  const bo = await phone(browser, baseURL, server, server.other);
  await expect(bo.getByText("Sam wants to train with you!")).toBeVisible();
  await expect(bo.getByText("Walk · Tomorrow evening")).toBeVisible();
  await expect(friendsTab(bo)).toHaveAccessibleName(/someone is waiting/);
  await fits(bo);
  // Looking is not answering: the dot stays until Bo says something.
  await friendsTab(bo).click();
  await shot(bo, "2-invited");
  const journey = bo.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Journey" });
  await journey.click();
  await expect(friendsTab(bo)).toHaveAccessibleName(/someone is waiting/);
  await shot(bo, "2b-dot");
  await friendsTab(bo).click();
  await bo.getByRole("button", { name: "I'm in" }).click();
  await expect(bo.getByText("You're in")).toBeVisible();
  await journey.click();
  await expect(friendsTab(bo)).toHaveAccessibleName("Friends");

  // Sam sees the answer on Home, then the plan in the feed, and cancels it.
  await sam.goto("/");
  await expect(sam.getByText("Bo: I'm in 💪")).toBeVisible();
  await sam.getByRole("button", { name: "Got it" }).click();
  await friendsTab(sam).click();
  await expect(sam.getByText("Bo's in")).toBeVisible();
  await shot(sam, "3-plan");
  await sam.getByRole("button", { name: "Cancel Walk with Bo" }).click();
  await sam.getByRole("button", { name: "Cancel Walk with Bo" }).click();
  await expect(sam.getByText("Walk with Bo")).toHaveCount(0);
  await bo.goto("/friends");
  await expect(bo.getByRole("link", { name: "Train together" })).toBeVisible();
  await expect(bo.getByText("Walk with Sam")).toHaveCount(0);
  await sam.context().close();
  await bo.context().close();
});
