import { expect, test } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";
import { fits, friendsTab, phone, profile, shot, stamps } from "./twoPhones";

// FB-083: a friend who has been quiet shows in the feed, a poke reaches them, and the answer comes back.
test("poke a quiet friend from the feed, and they answer", async ({ browser, baseURL }) => {
  const server = new FakeSupabase();
  server.friends = true;
  server.tables.set("profiles", new Map([
    ["p1", profile("p1", server.user.id, "Sam", { share_with_friends: true, avatar: "fox" })],
    ["p2", profile("p2", server.other.id, "Bo", { share_with_friends: true, share_progress: true, avatar: "panda" })],
  ]));
  const ended = new Date(Date.now() - 6 * 86_400_000).toISOString().replace("Z", "+00:00");
  server.tables.set("workout_sessions", new Map([
    ["w1", { ...stamps, id: "w1", user_id: server.other.id, template: "A", variant: "full", started_at: ended, finished_at: ended, soreness: null, back_note: null, level_ups: [{ group: "legs", level: 4, kg: 60, reps: 10 }] }],
  ]));
  const sam = await phone(browser, baseURL, server, server.user);
  await friendsTab(sam).click();
  await expect(sam.getByText("Bo's legs: 60 kg × 10")).toBeVisible();
  await expect(sam.getByText("Bo has been quiet for 6 days")).toBeVisible();
  await fits(sam);
  await shot(sam, "1-feed");
  // The card opens the workout; its button still works on its own.
  await sam.getByRole("link", { name: "Bo's legs: 60 kg × 10" }).click({ position: { x: 5, y: 5 } });
  await expect(sam.getByText("40 kg × 12, 12 · 42.5 kg × 10").first()).toBeVisible();
  await fits(sam);
  await shot(sam, "1b-workout");
  await sam.getByRole("link", { name: "Back to friends" }).click();
  await sam.context().setOffline(true);
  await sam.getByRole("button", { name: "Poke Bo" }).click();
  await expect(sam.getByText("Poked!")).toBeVisible();
  await sam.context().setOffline(false);
  await expect.poll(() => server.rows("pokes").map((p) => [p.from_user, p.to_user, p.kind])).toEqual([[server.user.id, server.other.id, "poke"]]);

  // Bo sees it on Home, without a number of days.
  const bo = await phone(browser, baseURL, server, server.other);
  const card = bo.getByLabel("Sam poked you!");
  await expect(card).toBeVisible();
  await expect(card).not.toContainText(/\d/);
  await fits(bo);
  await shot(bo, "2-poked");
  await card.getByRole("button", { name: "I'm in" }).click();
  await expect.poll(() => server.rows("pokes")[0]!.answer).toBe("in");

  await sam.reload();
  await expect(sam.getByRole("feed").getByText("I'm in 💪")).toBeVisible();

  // Bo turns it off, and Sam's phone stops hearing about it.
  await bo.goto("/profile?tab=details");
  await bo.getByRole("checkbox", { name: "Friends can see when I'm quiet" }).uncheck();
  await shot(bo, "3-switch");
  await bo.reload();
  await expect.poll(() => server.rows("profiles").find((p) => p.id === "p2")?.share_quiet).toBe(false);
  await sam.reload();
  await expect(sam.getByText("Bo's legs: 60 kg × 10")).toBeVisible();
  await expect(sam.getByText(/quiet for/)).toHaveCount(0);
  await sam.context().close();
  await bo.context().close();
});
