import { expect, test, type Page } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";
import { completeSetup, passLanding } from "./helpers";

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
  await passLanding(phone);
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

/** An account that already has a profile, a yoga class and a meal. */
function usedAccount() {
  const server = new FakeSupabase();
  const at = "2026-12-10T05:00:00+00:00";
  const mine = { created_at: at, updated_at: at, deleted_at: null, user_id: server.user.id };
  const put = (table: string, row: Record<string, unknown> & { id: string }) => server.tables.set(table, new Map([[row.id, { ...mine, ...row }]]));
  put("profiles", { id: "p1", household_id: "h1", display_name: "Sari", sex: "F", birth_year: 1993, height_cm: 155, weight_kg: 62, activity_factor: 1.375, sessions_per_week: 3, tier: "tier_2", level: "starting", who: null, is_pregnant_or_breastfeeding: false, share_with_partner: false, share_with_friends: false, share_button: false });
  put("class_logs", { id: "c1", done_on: "2026-12-10", done_at: at, class_type: "yoga", custom_name: null, body_parts: ["full"], duration_min: 60, effort: "easy", note: null });
  put("food_logs", { id: "f1", eaten_at: at, text: "Old meal", items: [], kcal: 300, protein_g: 10, source: "manual", status: "ok", corrected: false, kcal_min: null, kcal_max: null });
  return server;
}
const live = (server: FakeSupabase, table: string) => server.rows(table).filter((r) => !r.deleted_at).map((r) => r.id);

/** Logs a class on the phone as a guest, straight into its database, through the same outbox as the app. */
const logClass = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("lo-siento");
        open.onsuccess = () => {
          const tx = open.result.transaction(["profiles", "class_logs", "outbox"], "readwrite");
          const all = tx.objectStore("profiles").getAll();
          all.onsuccess = () => {
            const at = new Date().toISOString();
            const row = { id: "guest-class", profile_id: all.result[0].id, done_on: at.slice(0, 10), done_at: at, class_type: "yoga", custom_name: null, body_parts: ["full"], duration_min: 45, effort: "easy", note: null, created_at: at, updated_at: at, deleted_at: null };
            tx.objectStore("class_logs").put(row);
            tx.objectStore("outbox").put({ id: "guest-out", table: "class_logs", row_id: row.id, op: "upsert", payload: row, created_at: at });
          };
          tx.oncomplete = () => (open.result.close(), resolve());
          tx.onerror = () => reject(tx.error);
        };
      }),
  );

/** A guest with a logged class signs in to an account that has data too. */
async function bothHaveData(page: Page) {
  await page.goto("/");
  await completeSetup(page); // as "Budi"
  await planSaved(page);
  await logClass(page);
  await page.goto("/login");
  await google(page).click();
  await expect(page.getByRole("heading", { name: "Which one do you want?" })).toBeVisible();
}
const card = (page: Page, name: string) => page.getByRole("region", { name });

test("someone who only went through setup again keeps their account, without a question", async ({ page, context }) => {
  const server = usedAccount();
  await server.attach(context);
  await page.goto("/");
  await completeSetup(page); // as "Budi"
  await planSaved(page);
  await page.goto("/login");
  await google(page).click();
  await expect(home(page)).toBeVisible();
  await page.goto("/profile?tab=details");
  await expect(page.getByLabel("Nickname")).toHaveValue("Sari");
  expect(server.rows("profiles")).toHaveLength(1);
  expect(server.rows("week_plans")).toHaveLength(0);
});

test("both have data: the choice previews them, survives a reload, and the account can be kept", async ({ page, context }) => {
  const server = usedAccount();
  await server.attach(context);
  await page.setViewportSize({ width: 360, height: 740 });
  await bothHaveData(page);
  await expect(card(page, "In your account")).toContainText("Sari");
  await expect(card(page, "In your account")).toContainText("Last workout 10 Dec 2026");
  await expect(card(page, "On this phone")).toContainText("Budi");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  if (process.env.SHOTS) await page.waitForTimeout(800);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/choice-light.png`, fullPage: true });

  // Closed without answering: nothing moved, and it asks again.
  await page.goto("/");
  await expect(card(page, "On this phone")).toBeVisible();
  expect(live(server, "class_logs")).toEqual(["c1"]);

  await page.getByRole("button", { name: "Use account data" }).click();
  await expect(page.getByText("This removes 1 workout from this phone.")).toBeVisible();
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/confirm-light.png`, fullPage: true });
  await page.getByRole("button", { name: "Yes, use this" }).click();
  await expect(home(page)).toBeVisible();
  await page.goto("/profile?tab=details");
  await expect(page.getByLabel("Nickname")).toHaveValue("Sari");
  expect(live(server, "class_logs")).toEqual(["c1"]);
  expect(live(server, "food_logs")).toEqual(["f1"]);
});

test("phone data can replace the account's, and a phone already signed in follows", async ({ page, context, browser, baseURL }) => {
  const server = usedAccount();
  await server.attach(context);
  const other = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  await server.attach(other);
  const second = await other.newPage();
  await second.goto("/login");
  await google(second).click();
  await expect(home(second)).toBeVisible();

  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => localStorage.setItem("lo-siento:theme", "arcade-dark"));
  await bothHaveData(page);
  if (process.env.SHOTS) await page.waitForTimeout(800);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/choice-dark.png`, fullPage: true });
  await page.getByRole("button", { name: "Use phone data" }).click();
  await expect(page.getByText("This removes 1 workout and 1 day of food from your account, on every phone.")).toBeVisible();
  await page.getByRole("button", { name: "Yes, use this" }).click();
  await expect(home(page)).toBeVisible();
  await expect.poll(() => live(server, "class_logs")).toEqual(["guest-class"]);
  await expect.poll(() => live(server, "food_logs")).toEqual([]);
  expect(server.rows("profiles").map((p) => [p.id, p.display_name, p.share_with_friends])).toEqual([["p1", "Budi", false]]);

  // The details form keeps what it opened with, so open it again once the sync on open has run.
  await expect(async () => {
    await second.goto("/profile?tab=details");
    await expect(second.getByLabel("Nickname")).toHaveValue("Budi", { timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
  await other.close();
});

test("not now signs out and keeps the phone as it was", async ({ page, context }) => {
  const server = usedAccount();
  await server.attach(context);
  await bothHaveData(page);
  await page.getByRole("button", { name: "Not now, sign out" }).click();
  await page.getByRole("link", { name: "Use without an account" }).click();
  await expect(home(page)).toBeVisible();
  await page.goto("/profile?tab=details");
  await expect(page.getByLabel("Nickname")).toHaveValue("Budi");
  expect(live(server, "class_logs")).toEqual(["c1"]);
});

test("no answer from the server: the app keeps working on the phone's data and asks later", async ({ page, context }) => {
  const server = usedAccount();
  await server.attach(context);
  await page.goto("/");
  await completeSetup(page);
  await planSaved(page);
  await logClass(page);
  await context.route("https://supabase.test/rest/**", (route) => route.abort());
  await page.goto("/login");
  await google(page).click();
  // The Supabase client tries a few times first, about 7 seconds.
  await expect(page.getByText("Couldn't get your data just now.")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("link", { name: "Skip for now" }).click();
  await expect(home(page)).toBeVisible();
  await context.unroute("https://supabase.test/rest/**");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Which one do you want?" })).toBeVisible();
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
    display_name: "Sari", shared: true, workouts: 14, trophies: { crown: 3, achievements: ["first-session", "sessions-5", "sessions-10", "first-load-up", "weeks-1", "food-first"] }, level_sets: [{ exercise_id: "leg_press", kg: 55, reps: 10 }, { exercise_id: "chest_press", kg: 22.5, reps: 12 }, { exercise_id: "lat_pulldown", kg: 30, reps: 10 }],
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
  await expect(page.locator(".crown-in [data-crown=silver]")).toBeVisible();
  await expect(page.getByLabel("Achievements", { exact: true }).getByRole("listitem")).toHaveCount(5);
  await expect(page.getByLabel("Strength", { exact: true }).getByRole("listitem")).toHaveCount(3);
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
