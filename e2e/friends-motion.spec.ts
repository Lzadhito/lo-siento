import { expect, test, type Page } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";
import { fits, friendsTab, phone, profile, shot, stamps } from "./twoPhones";

/** FB-087: high fives, pokes, tabs and the race move, and the tap still counts at once. */
const flying = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { hands: number; bits: number; walks: number };
    w.hands = w.bits = w.walks = 0;
    new MutationObserver((all) =>
      all.forEach((m) =>
        m.addedNodes.forEach((n) => {
          const c = (n as Element).classList;
          if (c?.contains("motion-hand")) w.hands++;
          if (c?.contains("workout-bit")) w.bits++;
        }),
      ),
    ).observe(document.body, { childList: true });
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if ((this as Element).hasAttribute("data-racer")) w.walks++;
      return animate.apply(this, args);
    };
  });
const seen = (page: Page) =>
  page.evaluate(() => {
    const { hands, bits, walks } = window as unknown as { hands: number; bits: number; walks: number };
    return { hands, bits, walks };
  });

function setup() {
  const server = new FakeSupabase();
  server.friends = true;
  server.tables.set("profiles", new Map([
    ["p1", profile("p1", server.user.id, "Sam", { share_with_friends: true, avatar: "fox" })],
    ["p2", profile("p2", server.other.id, "Bo", { share_with_friends: true, avatar: "panda" })],
  ]));
  const ended = new Date(Date.now() - 6 * 86_400_000).toISOString().replace("Z", "+00:00");
  server.tables.set("workout_sessions", new Map([
    ["w1", { ...stamps, id: "w1", user_id: server.other.id, template: "A", variant: "full", started_at: ended, finished_at: ended, soreness: null, back_note: null, level_ups: [] }],
  ]));
  return server;
}

test("a high five and a poke fly to the friend, offline, and tabs slide", async ({ browser, baseURL }) => {
  const server = setup();
  const sam = await phone(browser, baseURL, server, server.user);
  await friendsTab(sam).click();
  await expect(sam.getByText("Bo has been quiet for 6 days")).toBeVisible();
  await sam.context().setOffline(true);
  await flying(sam);
  await sam.getByRole("button", { name: "High five Bo" }).click();
  await expect(sam.getByLabel("Your cheer")).toBeVisible();
  await sam.getByRole("button", { name: "Poke Bo" }).click();
  await expect(sam.getByText("Poked!")).toBeVisible();
  await shot(sam, "fm-feed");
  await expect.poll(async () => (await seen(sam)).hands).toBe(2);
  await expect(sam.locator(".motion-hand")).toHaveCount(0);
  await fits(sam);

  // The pill travels and leaves nothing behind.
  await sam.getByRole("link", { name: "Race", exact: true }).click();
  await expect(sam.getByText("Race a friend to the castle")).toBeVisible();
  await sam.getByRole("link", { name: "Feed", exact: true }).click();
  await expect(sam.getByText("Poked!")).toBeVisible();
  await expect(sam.locator(".motion-pill")).toHaveCount(0);
  await expect(sam.locator(".motion-pilled")).toHaveCount(0);
  await sam.context().close();
});

test("opening a race walks both there, and whoever reached the castle gets confetti", async ({ browser, baseURL }) => {
  const server = setup();
  server.tables.set("races", new Map([["r1", { id: "r1", from_user: server.user.id, to_user: server.other.id, status: "on", goal: 3, proposed_by: server.user.id, started_on: "2026-12-01", from_count: 2, to_count: 1, ...stamps }]]));
  const sam = await phone(browser, baseURL, server, server.user);
  await friendsTab(sam).click();
  await expect(sam.getByRole("link", { name: "Race", exact: true })).toBeVisible();
  await flying(sam);
  await sam.getByRole("link", { name: "Race", exact: true }).click();
  await expect(sam.getByText("2 of 3")).toBeVisible();
  await expect.poll(async () => (await seen(sam)).walks).toBe(2);
  await expect.poll(() => sam.getByRole("progressbar", { name: "You" }).getAttribute("value")).toBe("2");
  await shot(sam, "fm-race");

  Object.assign(server.tables.get("races")!.get("r1")!, { from_count: 3 });
  await sam.reload();
  await expect(sam.getByText("3 of 3")).toBeVisible();
  await flying(sam);
  await sam.getByRole("link", { name: "Feed", exact: true }).click();
  await sam.getByRole("link", { name: "Race", exact: true }).click();
  await expect.poll(async () => (await seen(sam)).bits).toBeGreaterThan(0);
  await fits(sam);
  await sam.context().close();
});

test("reduced motion: no hand, no walk", async ({ browser, baseURL }) => {
  const server = setup();
  const sam = await phone(browser, baseURL, server, server.user);
  await sam.emulateMedia({ reducedMotion: "reduce" });
  await friendsTab(sam).click();
  await flying(sam);
  await sam.getByRole("button", { name: "High five Bo" }).click();
  await expect(sam.getByLabel("Your cheer")).toBeVisible();
  expect((await seen(sam)).hands).toBe(0);
  await sam.context().close();
});
