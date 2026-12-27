import { expect, test } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";
import { at, fits, friendsTab, phone, profile, shot, stamps } from "./twoPhones";

// FB-057: find someone by name, follow, reject, accept, see their activity, unfollow.
for (const theme of ["light", "dark"] as const) {
  test(`follow by name, accept or reject, unfollow (${theme})`, async ({ browser, baseURL }) => {
    const server = new FakeSupabase();
    server.tables.set("profiles", new Map([
      ["p1", profile("p1", server.user.id, "Sam")],
      ["p2", profile("p2", server.other.id, "Bo", { avatar: "panda", share_with_friends: true, share_classes_with_friends: true })],
      ["p3", profile("p3", "33333333-3333-4333-8333-333333333333", "Boris", { avatar: "fox" })],
    ]));
    server.tables.set("class_logs", new Map([["c1", { ...stamps, id: "c1", user_id: server.other.id, done_on: at.slice(0, 10), done_at: at, class_type: "walk", custom_name: null, body_parts: ["legs"], duration_min: 30, effort: "easy", note: null }]]));
    const sam = await phone(browser, baseURL, server, server.user);
    const bo = await phone(browser, baseURL, server, server.other);
    if (theme === "dark") {
      for (const p of [sam, bo]) {
        await p.goto("/settings");
        await p.getByLabel("Dark mode").check();
      }
    }
    const people = (p: typeof sam) => p.getByRole("link", { name: /People/ }).click();
    const search = sam.getByRole("searchbox", { name: "Find people by name" });

    await friendsTab(sam).click();
    await shot(sam, `${theme}-1-empty`);
    await sam.getByRole("link", { name: "Find friends" }).click();
    await expect(friendsTab(sam)).toHaveClass(/dock-active/);
    await expect(friendsTab(sam)).toHaveAttribute("aria-current", "true");
    await search.fill("bo");
    await sam.getByRole("button", { name: "Follow Bo", exact: true }).click();
    await expect(sam.getByRole("button", { name: /Take back your request to Bo$/ })).toBeVisible();
    await fits(sam);
    await shot(sam, `${theme}-2-search`);

    // Bo gets a dot, then says no. Sam still sees "Requested", nothing else.
    await bo.reload();
    await expect(friendsTab(bo)).toHaveAccessibleName(/someone is waiting/);
    await friendsTab(bo).click();
    await people(bo);
    await expect(bo.getByRole("button", { name: "Accept Sam" })).toBeVisible();
    await fits(bo);
    await shot(bo, `${theme}-3-request`);
    await bo.getByRole("button", { name: "Reject Sam" }).click();
    await expect(bo.getByRole("button", { name: "Accept Sam" })).toBeHidden();
    await sam.reload();
    await expect(sam.getByRole("button", { name: /Take back your request to Bo/ })).toBeVisible();

    // Sam takes it back and asks again. This time Bo accepts.
    await sam.getByRole("button", { name: /Take back your request to Bo/ }).click();
    await search.fill("bo");
    await sam.getByRole("button", { name: "Follow Bo", exact: true }).click();
    await expect(sam.getByRole("button", { name: /Take back your request to Bo$/ })).toBeVisible();
    await bo.reload();
    await bo.getByRole("button", { name: "Accept Sam" }).click();
    await expect(bo.getByRole("link", { name: "Sam" })).toBeVisible();

    await sam.goto("/friends");
    await expect(sam.getByLabel("From your friends").getByText("Walk")).toBeVisible();
    await expect(sam.getByText("Friends can't see your sessions.")).toBeVisible();
    await fits(sam);
    await shot(sam, `${theme}-4-activity`);
    await people(sam);
    await fits(sam);
    await shot(sam, `${theme}-5-people`);

    await sam.getByRole("link", { name: "Bo" }).click();
    await expect(sam.getByLabel("Activity", { exact: true }).getByText("Walk")).toBeVisible();
    await shot(sam, `${theme}-7-profile`);
    await sam.getByRole("button", { name: "Unfollow" }).click();
    await fits(sam);
    await sam.getByRole("button", { name: /^Tap again/ }).click();
    await expect(sam).toHaveURL(/tab=people/);
    await expect(sam.getByText("No friends yet.")).toBeVisible();
    await bo.reload();
    await expect(bo.getByText("No friends yet.")).toBeVisible();

    await sam.goto("/profile?tab=details");
    await sam.getByLabel("What friends see").evaluate((e) => e.scrollIntoView({ block: "center" }));
    await fits(sam);
    await shot(sam, `${theme}-6-sharing`);
    await sam.context().close();
    await bo.context().close();
  });
}
