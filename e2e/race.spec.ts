import { expect, test } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";
import { fits, friendsTab, phone, profile, shot } from "./twoPhones";

// FB-083: ask a friend to race, they name another goal, it starts once both agree, and one gets there first.
test("race a friend to a goal both agree on", async ({ browser, baseURL }) => {
  const server = new FakeSupabase();
  server.friends = true;
  server.tables.set("profiles", new Map([
    ["p1", profile("p1", server.user.id, "Sam", { avatar: "fox" })],
    ["p2", profile("p2", server.other.id, "Bo", { avatar: "cat" })],
  ]));
  const sam = await phone(browser, baseURL, server, server.user);
  await friendsTab(sam).click();
  await sam.getByRole("link", { name: "Race", exact: true }).click();
  await expect(sam.getByText("Race a friend to the castle")).toBeVisible();
  await fits(sam);
  await shot(sam, "r1-empty");
  await sam.getByRole("link", { name: "Start a race" }).click();
  await expect(sam.getByRole("button", { name: "Pick a friend" })).toBeDisabled();
  await sam.getByRole("button", { name: "Bo" }).click();
  await fits(sam);
  await shot(sam, "r2-new");
  await sam.getByRole("button", { name: "Challenge Bo" }).click();
  await expect(sam.getByText("Asked Bo to race")).toBeVisible();

  // Bo gets it on Home and wants a shorter one.
  const bo = await phone(browser, baseURL, server, server.other);
  await expect(bo.getByText("Sam wants to race you!")).toBeVisible();
  await expect(friendsTab(bo)).toHaveAccessibleName(/someone is waiting/);
  await fits(bo);
  await friendsTab(bo).click();
  await bo.getByRole("link", { name: /^Race/ }).click();
  await shot(bo, "r3-ask");
  await bo.getByRole("button", { name: "Change goal" }).click();
  await bo.getByRole("button", { name: "Fewer workouts" }).click();
  await bo.getByRole("button", { name: "Fewer workouts" }).click();
  await shot(bo, "r4-change");
  await bo.getByRole("button", { name: "Suggest 3 workouts" }).click();
  await expect(bo.getByText("Asked Sam to race").first()).toBeVisible();

  await sam.reload();
  await expect(sam.getByText("Bo wants to race you!")).toBeVisible();
  await expect(sam.getByText("First to 3 workouts")).toBeVisible();
  await sam.getByRole("button", { name: "Let's race" }).click();
  await expect(sam.getByRole("heading", { name: "You and Bo" })).toBeVisible();
  await fits(sam);

  Object.assign(server.tables.get("races")!.get("r1")!, { from_count: 2, to_count: 1 });
  await sam.reload();
  await expect(sam.getByText("2 of 3")).toBeVisible();
  await shot(sam, "r5-race");

  Object.assign(server.tables.get("races")!.get("r1")!, { from_count: 3 });
  await sam.goto("/");
  await expect(sam.getByText("You got there first!")).toBeVisible();
  await shot(sam, "r6-won");
  await sam.getByRole("button", { name: "Nice!" }).click();
  await expect(sam.getByText("You got there first!")).toHaveCount(0);
  await friendsTab(sam).click();
  await sam.getByRole("link", { name: "Race", exact: true }).click();
  await sam.getByRole("link", { name: "Race again" }).click();
  await expect(sam.getByRole("button", { name: "Challenge Bo" })).toBeEnabled();
  await sam.context().close();
  await bo.context().close();
});
