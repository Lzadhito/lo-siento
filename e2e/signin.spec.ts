import { expect, test, type Page } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";
import { completeSetup } from "./helpers";

const google = (page: Page) => page.getByRole("button", { name: "Sign in with Google" });
const home = (page: Page) => page.getByRole("heading", { name: "Side Quest", exact: true });

/** Home shows as soon as the profile exists; the week plan is written just after. Wait for it before a full page load. */
const planSaved = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            const open = indexedDB.open("lo-siento");
            open.onsuccess = () => {
              const count = open.result.transaction("week_plans").objectStore("week_plans").count();
              count.onsuccess = () => {
                open.result.close();
                resolve(count.result);
              };
            };
          }),
      ),
    )
    .toBe(1);

test("a guest's data goes to the account, and a new phone gets it back without setup", async ({ page, context, browser, baseURL }) => {
  const server = new FakeSupabase();
  await server.attach(context);
  await page.goto("/");
  await completeSetup(page);
  await planSaved(page);

  await page.goto("/settings");
  await google(page).click();
  await expect(home(page)).toBeVisible();
  await expect.poll(() => server.rows("profiles").length).toBe(1);
  await expect.poll(() => server.rows("week_plans").length).toBe(1);

  // A second phone with nothing on it: this used to end in setup again.
  let release = () => {};
  server.hold = new Promise((r) => (release = r));
  const other = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  await server.attach(other);
  const phone = await other.newPage();
  await phone.goto("/");
  await phone.getByRole("button", { name: "Have an account? Sign in" }).click();
  await expect(phone.getByRole("heading", { name: "Getting your stuff" })).toBeVisible();
  expect(await phone.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  release();
  await expect(home(phone)).toBeVisible();
  await phone.goto("/profile?tab=details");
  await expect(phone.getByLabel("Nickname")).toHaveValue("Budi");
  await phone.goto("/setup");
  await expect(home(phone)).toBeVisible();
  await other.close();
});

test("someone who went through setup again keeps their first profile, and sync works", async ({ page, context }) => {
  const server = new FakeSupabase();
  await server.attach(context);
  const at = "2026-12-10T05:00:00+00:00";
  const stamps = { created_at: at, updated_at: at, deleted_at: null };
  const user_id = server.user.id;
  server.tables.set("profiles", new Map([["p1", { ...stamps, id: "p1", user_id, household_id: "h1", display_name: "Sari", sex: "F", birth_year: 1993, height_cm: 155, weight_kg: 62, activity_factor: 1.375, sessions_per_week: 3, tier: "tier_2", level: "starting", who: null, is_pregnant_or_breastfeeding: false, share_with_partner: false, share_with_friends: false, share_button: false }]]));
  await page.goto("/");
  await completeSetup(page); // as "Budi"
  await planSaved(page);
  await page.goto("/login");
  await google(page).click();
  await expect(home(page)).toBeVisible();
  await page.goto("/profile?tab=details");
  await expect(page.getByLabel("Nickname")).toHaveValue("Sari");
  // Nothing is stuck: the plan made during the second setup reached the account.
  await expect.poll(() => server.rows("week_plans").map((r) => r.user_id)).toEqual([user_id]);
  expect(server.rows("profiles")).toHaveLength(1);
});

test("a brand new account goes to setup, and the profile is linked to it", async ({ page, context }) => {
  const server = new FakeSupabase();
  await server.attach(context);
  await page.goto("/login");
  await google(page).click();
  await completeSetup(page);
  await expect.poll(() => server.rows("profiles").map((r) => [r.display_name, r.user_id])).toEqual([["Budi", server.user.id]]);
});

test("cancelling at Google shows a friendly message once", async ({ page, context }) => {
  const server = new FakeSupabase();
  server.googleSays = "cancel";
  await server.attach(context);
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/login");
  await google(page).click();
  await expect(page.getByText("Sign-in didn't finish.")).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
  await expect(google(page)).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.getByRole("link", { name: "Use without an account" }).click();
  await expect(page.getByRole("heading", { name: "Your throne is waiting" })).toBeVisible();
});

test("a friend's profile opens from the Friends page, and is gone once they stop sharing (FB-053)", async ({ page, context }) => {
  const server = new FakeSupabase();
  const id = "22222222-2222-4222-8222-222222222222";
  server.rpc["my_friends"] = [{ friendship_id: "f1", user_id: id, display_name: "Sari", status: "active", since: "2026-12-01T00:00:00+00:00" }];
  const day = (n: number) => `2026-12-${String(n).padStart(2, "0")}`;
  server.rpc["friend_progress"] = {
    display_name: "Sari", shared: true, workouts: 14,
    lifts: [[2, 20], [5, 20], [9, 22.5], [12, 25], [16, 25], [19, 27.5]].map(([d, kg]) => ({ exercise_id: "leg_press", day: day(d!), kg, reps: 10 })),
    body: [[2, 62.4], [9, 62.1], [16, 61.8]].map(([d, kg]) => ({ day: day(d!), kg })),
  };
  await server.attach(context);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/login");
  await google(page).click();
  await completeSetup(page);
  await page.goto("/friends?tab=people");
  await page.getByRole("link", { name: "Sari" }).click();
  await expect(page.getByRole("heading", { name: "Sari" })).toBeVisible();
  await expect(page.getByText("14 workouts so far")).toBeVisible();
  await expect(page.getByRole("img", { name: /^Leg press, kg/ })).toBeVisible();
  await expect(page.getByRole("img", { name: /^Body weight, kg/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  if (process.env.SHOTS) await page.waitForTimeout(800);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/light-friend.png`, fullPage: true });
  server.rpc["friend_progress"] = { display_name: "Sari", shared: false };
  await page.reload();
  await expect(page.getByText("Lifting progress isn't shared.")).toBeVisible();
  await expect(page.getByRole("img", { name: /^Leg press/ })).toBeHidden();
});
