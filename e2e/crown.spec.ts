import { test, expect, type Page } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-054: the crown, the road to the castle and the crowning. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;
test.use({ viewport: { width: 360, height: 780 }, deviceScaleFactor: shots ? 2 : 1 });

/** Puts finished walks on this phone, one every second day, the latest two days ago. */
const seedWalks = (page: Page, count: number) =>
  page.evaluate(async (n) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("lo-siento");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const t = db.transaction(["profiles", "class_logs"], "readwrite");
    const all = t.objectStore("profiles").getAll();
    all.onsuccess = () => {
      for (let i = 1; i <= n; i++) {
        const at = new Date(Date.now() - i * 2 * 86_400_000).toISOString();
        t.objectStore("class_logs").put({
          id: crypto.randomUUID(), profile_id: all.result[0].id, updated_at: at, deleted_at: null, class_type: "walk", custom_name: null,
          body_parts: ["legs"], duration_min: 15, effort: "good", done_at: at, done_on: at.slice(0, 10),
        });
      }
    };
    await new Promise((resolve) => (t.oncomplete = resolve));
    db.close();
  }, count);

for (const look of ["light", "dark"]) {
  test(`the crown grows, walks the road and is celebrated, offline (${look})`, async ({ page, context }) => {
    const shot = async (name: string) => {
      if (shots) await page.screenshot({ path: `${shots}/${look}-${name}.png` });
    };
    const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    const mine = page.getByRole("button", { name: "Profile and settings" }).locator(".avatar-crown");
    const moment = page.getByRole("dialog", { name: "Reward moment" });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await completeSetup(page);
    if (look === "dark") {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
    }
    await context.setOffline(true);
    await page.goto("/profile?tab=details");
    await expect(mine).toHaveCount(0); // no workout yet, no crown
    await page.getByRole("button", { name: "Change avatar" }).click();
    await page.getByRole("button", { name: "Fox" }).click();

    await seedWalks(page, 11);
    await page.goto("/");
    await expect(moment).toBeVisible();
    await moment.getByRole("button", { name: "Nice!" }).click();
    await expect(mine).toHaveAttribute("data-crown", "bronze");
    await expect.poll(() => mine.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    const road = page.getByRole("img", { name: "Step 11 of 12" });
    await expect(road.locator("[data-castle]")).toHaveAttribute("data-castle", "silver");
    // The crown stays inside the screen and clear of the tabs.
    const crown = (await mine.boundingBox())!;
    const tabs = (await page.getByRole("navigation", { name: "Main" }).boundingBox())!;
    const avatar = (await page.getByRole("button", { name: "Profile and settings" }).boundingBox())!;
    expect(crown.y).toBeGreaterThanOrEqual(0);
    expect(avatar.y + avatar.height).toBeLessThanOrEqual(tabs.y + 1);
    await fits();
    await shot("top");
    await road.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 200));
    await shot("road");

    await page.goto("/walk");
    await page.getByRole("button", { name: "Already walked? Log it" }).click();
    await page.getByRole("radio", { name: "Good" }).check();
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(moment.getByRole("img", { name: "Silver crown" })).toBeVisible();
    await shot("crowning");
    await moment.getByRole("button", { name: "Nice!" }).click();
    await expect(mine).toHaveAttribute("data-crown", "silver");

    await page.goto("/achievements");
    const shelf = page.getByRole("list", { name: "Crowns" });
    await expect(shelf.getByRole("img")).toHaveCount(6);
    await expect(shelf.getByRole("img", { name: /yours$/ })).toHaveCount(3);
    await fits();
    await shot("crowns");
    await page.getByRole("list", { name: "Training" }).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 20));
    await shot("shields");
    await page.goto("/profile?tab=details");
    await expect(page.locator("main .avatar-crown")).toHaveAttribute("data-crown", "silver");
    await shot("profile");
  });
}
