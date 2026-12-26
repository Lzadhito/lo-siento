import { expect, test, type Browser, type Page } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";

// FB-049: two accounts, two phones. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

const at = new Date(Date.now() - 60_000).toISOString().replace("Z", "+00:00");
const stamps = { created_at: at, updated_at: at, deleted_at: null };
const profile = (id: string, user_id: string, display_name: string, over: object = {}) => ({
  ...stamps, share_progress: false, share_body_weight: false, id, user_id, household_id: null, display_name, sex: "F", birth_year: 1993, height_cm: 160, weight_kg: 60, activity_factor: 1.375, sessions_per_week: 3,
  tier: "tier_2", level: "starting", who: null, is_pregnant_or_breastfeeding: false, share_with_partner: false, share_with_friends: false, share_button: false, avatar: null, ...over,
});

async function phone(browser: Browser, baseURL: string | undefined, server: FakeSupabase, user: FakeSupabase["user"]): Promise<Page> {
  const context = await browser.newContext({ baseURL, viewport: { width: 360, height: 780 }, serviceWorkers: "block", deviceScaleFactor: shots ? 2 : 1 });
  await server.attach(context, user);
  const page = await context.newPage();
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in with Google" }).click();
  await expect(page.getByRole("heading", { name: "Side Quest", exact: true })).toBeVisible();
  return page;
}
const shot = async (page: Page, name: string) => {
  if (!shots) return;
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${shots}/${name}.png` });
};
const friendsTab = (page: Page) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /Friends/ });
const fits = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);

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
  await expect(bo.getByText("Sam finished a class")).toHaveCount(0);

  const sam = await phone(browser, baseURL, server, server.user);
  await friendsTab(sam).click();
  await expect(sam.getByText("Show friends your classes and walks too?")).toBeVisible();
  await shot(sam, "1-ask-classes");
  await sam.getByRole("button", { name: "Yes", exact: true }).click();
  await expect(sam.getByText("Show friends your classes and walks too?")).toBeHidden(); // saved on the phone
  await sam.reload();
  await expect.poll(() => server.rows("profiles").find((p) => p.id === "p1")?.share_classes_with_friends).toBe(true);

  // Bo sees it on Home and high fives without signal. It goes out once the phone is back online.
  await bo.reload();
  await expect(bo.getByText("Sam finished a class")).toBeVisible();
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
