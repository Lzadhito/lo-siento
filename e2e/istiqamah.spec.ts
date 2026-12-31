import { expect, test, type Page } from "@playwright/test";
import { FakeSupabase } from "./fakeSupabase";
import { completeSetup } from "./helpers";

// FB-079. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;
test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 });

async function finishSession(page: Page) {
  // The seeded walks move the person up the path, so close that celebration first.
  await page.goto("/");
  await page.getByRole("dialog", { name: "Reward moment" }).getByRole("button", { name: "Nice!" }).click();
  await page.goto("/today");
  await page.getByRole("button", { name: "Start session" }).click();
  const move = page.getByRole("article", { name: "Machine chest press", exact: true });
  await move.getByRole("button", { name: "Log set 1", exact: true }).click();
  await expect(move.getByRole("button", { name: /^Set 1 logged/ })).toBeVisible();
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(page.getByRole("heading", { name: "Nice work" })).toBeVisible();
}

/** Two finished walks earlier this month, so the next workout is the third. */
const seedWalks = (page: Page) =>
  page.evaluate(async () => {
    const account = localStorage.getItem("lo-siento:account");
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open(account ? `lo-siento:${account}` : "lo-siento");
      open.onsuccess = () => resolve(open.result);
    });
    const names = [...db.objectStoreNames].filter((n) => n === "profiles" || n === "class_logs");
    const t = db.transaction(names, "readwrite");
    const all = t.objectStore("profiles").getAll();
    all.onsuccess = () => {
      for (const i of [1, 2]) {
        const at = new Date(Date.now() - i * 2 * 86_400_000).toISOString();
        t.objectStore("class_logs").put({
          id: crypto.randomUUID(), profile_id: all.result[0].id, updated_at: at, deleted_at: null, class_type: "walk", custom_name: null,
          body_parts: ["legs"], duration_min: 15, effort: "good", done_at: at, done_on: at.slice(0, 10),
        });
      }
    };
    await new Promise((resolve) => (t.oncomplete = resolve));
    db.close();
  });

test("a signed-in person sees the card from the third workout, until they close it", async ({ page, context }) => {
  await new FakeSupabase().attach(context);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await completeSetup(page);
  await page.goto("/settings");
  await expect(page.getByRole("link", { name: "Istiqamah", exact: true })).toHaveAttribute("href", "https://istiqamah.lzadhito.com");
  await page.getByRole("button", { name: "Sign in with Google" }).click();
  await expect(page.getByRole("heading", { name: "Side Quest", exact: true })).toBeVisible();
  // The browser is signed in once the account name shows.
  await page.goto("/settings");
  await expect(page.getByText("Signed in as sam@example.com")).toBeVisible();

  await seedWalks(page);
  await finishSession(page);
  const moment = page.getByRole("dialog", { name: "Reward moment" });
  await moment.getByRole("button", { name: "Tune next workout" }).click();
  const card = page.getByLabel("Istiqamah", { exact: true });
  await expect(card.getByRole("link", { name: "Open Istiqamah" })).toBeVisible();
  if (shots) {
    await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.screenshot({ path: `${shots}/live-card.png` });
  }
  await card.getByRole("button", { name: "Not now" }).click();
  await expect(card).toHaveCount(0);
});

test("a guest does not see the card", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  await seedWalks(page);
  await finishSession(page);
  await expect(page.getByLabel("Istiqamah", { exact: true })).toHaveCount(0);
});
