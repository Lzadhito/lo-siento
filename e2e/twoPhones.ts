import { expect, type Browser, type Page } from "@playwright/test";
import type { FakeSupabase } from "./fakeSupabase";

// Two accounts on two phones (FB-049). SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

export const at = new Date(Date.now() - 60_000).toISOString().replace("Z", "+00:00");
export const stamps = { created_at: at, updated_at: at, deleted_at: null };
export const profile = (id: string, user_id: string, display_name: string, over: object = {}) => ({
  ...stamps, share_progress: false, share_body_weight: false, id, user_id, household_id: null, display_name, sex: "F", birth_year: 1993, height_cm: 160, weight_kg: 60, activity_factor: 1.375, sessions_per_week: 3,
  tier: "tier_2", level: "starting", who: null, is_pregnant_or_breastfeeding: false, share_with_partner: false, share_with_friends: false, share_button: false, avatar: null, ...over,
});

export async function phone(browser: Browser, baseURL: string | undefined, server: FakeSupabase, user: FakeSupabase["user"]): Promise<Page> {
  const context = await browser.newContext({ baseURL, viewport: { width: 360, height: 780 }, serviceWorkers: "block", deviceScaleFactor: shots ? 2 : 1 });
  await server.attach(context, user);
  const page = await context.newPage();
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in with Google" }).click();
  await expect(page.getByRole("heading", { name: "Side Quest", exact: true })).toBeVisible();
  return page;
}
export const shot = async (page: Page, name: string) => {
  if (!shots) return;
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${shots}/${name}.png` });
};
export const friendsTab = (page: Page) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /Friends/ });
export const fits = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
