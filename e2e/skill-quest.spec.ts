import { test, expect, type Page } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

// FB-088: pick the carrying quest, train it, pass its small tests, unlock it and use it. SHOTS=dir saves screenshots.
const shots = process.env.SHOTS;
test.use({ viewport: { width: 360, height: 780 }, deviceScaleFactor: shots ? 2 : 1 });

/**
 * Moves the quest's start back a month and puts finished walks on this phone, one a day, from `newest` days ago
 * backwards, so they count for the quest (a walk counts once a day).
 */
const seedWalks = (page: Page, count: number, newest: number) =>
  page.evaluate(
    async ([n, last]) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const open = indexedDB.open("lo-siento");
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
      const t = db.transaction(["profiles", "class_logs", "skill_quests"], "readwrite");
      const all = t.objectStore("profiles").getAll();
      all.onsuccess = () => {
        for (let i = 0; i < n!; i++) {
          const at = ago(last! + i);
          t.objectStore("class_logs").put({
            id: crypto.randomUUID(), profile_id: all.result[0].id, updated_at: at, deleted_at: null, class_type: "walk", custom_name: null,
            body_parts: ["legs"], duration_min: 15, effort: "easy", done_at: at, done_on: at.slice(0, 10),
          });
        }
      };
      const quests = t.objectStore("skill_quests").getAll();
      quests.onsuccess = () => {
        for (const q of quests.result) t.objectStore("skill_quests").put({ ...q, started_at: ago(30) });
      };
      await new Promise((resolve) => (t.oncomplete = resolve));
      db.close();
    },
    [count, newest],
  );

test("the carrying quest from picking it to using it, offline", async ({ page, context }) => {
  const shot = async (name: string) => {
    if (shots) await page.screenshot({ path: `${shots}/${name}.png` });
  };
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  test.slow();
  const dismiss = async () => {
    const dialog = page.getByRole("dialog", { name: "Reward moment" });
    await dialog.getByRole("button", { name: /^(Nice!|Tune next workout)$/ }).click();
    await expect(dialog).toBeHidden();
  };
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);

  await page.getByRole("link", { name: "Skill quest" }).click();
  await shot("1-choose");
  await fits();
  await page.getByRole("button", { name: "Start this quest" }).click();
  await expect(page.getByRole("img", { name: "0 of 12 steps" })).toBeVisible();

  // The moves that build it are named on Today.
  await page.goto("/today");
  await expect(page.getByTestId("quest-note")).toContainText("builds your carry");
  await page.getByTestId("quest-note").evaluate((el) => el.scrollIntoView({ block: "start" }));
  await shot("3-today");

  await page.goto("/");
  await seedWalks(page, 4, 9);
  await page.reload();
  const card = page.getByRole("link", { name: /Carry my child upstairs/ });
  await expect(card).toContainText("Small test ready!");
  // The walks are celebrated first.
  const moment = page.getByRole("dialog", { name: "Reward moment" });
  await dismiss();
  await shot("2-home");
  await fits();

  const pass = async (kg: number) => {
    await page.getByRole("button", { name: "Try the test" }).click();
    await expect(page.getByRole("heading", { name: `Carry ${kg} kg up one flight` })).toBeVisible();
    if (kg === 5) await shot("4-test");
    await fits();
    await page.getByRole("button", { name: "I did it" }).click();
  };
  await page.goto("/quest");
  await page.getByRole("button", { name: "Try the test" }).click();
  await page.getByRole("button", { name: "Next time" }).click();
  await pass(5);
  await expect(page.getByText("Carry 8 kg up one flight")).toBeVisible(); // saved, and the next test is ahead

  await page.goto("/");
  await seedWalks(page, 8, 1);
  await page.goto("/quest");
  await dismiss();
  await pass(8);
  await expect(page.getByText("Carry 10 kg up one flight")).toBeVisible();
  await pass(10);

  await expect(moment).toContainText("You can carry your child upstairs!");
  await shot("5-unlock");
  await celebrate(page, "You can carry your child upstairs!");

  await expect(page.getByTestId("used-count")).toHaveText("0");
  await page.getByRole("button", { name: "Used it today" }).click();
  await expect(page.getByTestId("used-count")).toHaveText("1");
  await shot("6-use");
  await fits();
  await page.reload();
  await expect(page.getByTestId("used-count")).toHaveText("1");
});
