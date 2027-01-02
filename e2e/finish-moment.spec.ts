import { test, expect, type Page } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-080: every finished workout ends on the finish moment, with motion, offline. SHOTS=dir saves screenshots.
const shots = process.env.SHOTS;
test.use({ viewport: { width: 360, height: 740 } });

/** Moves the workouts on this phone two days back, so the next one is a new day. */
const age = (page: Page) =>
  page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open("lo-siento");
      open.onsuccess = () => resolve(open.result);
    });
    const store = db.transaction("workout_sessions", "readwrite").objectStore("workout_sessions");
    await new Promise<void>((resolve) => {
      store.getAll().onsuccess = (e) => {
        const back = (t: string) => new Date(Date.parse(t) - 2 * 86_400_000).toISOString();
        for (const s of (e.target as IDBRequest).result) store.put({ ...s, started_at: back(s.started_at), finished_at: back(s.finished_at) });
        store.transaction.oncomplete = () => resolve();
      };
    });
    db.close();
  });

async function train(page: Page) {
  await page.goto("/today");
  await page.getByRole("button", { name: "Start session" }).click();
  await page.getByRole("button", { name: "Log set 1" }).first().click();
  await expect(page.getByRole("group", { name: "Soreness" })).toHaveCount(0);
  await page.getByRole("button", { name: "Finish session" }).click();
}

for (const look of ["light", "dark"]) {
  test(`a crown, then a plain step, then the questions (${look})`, async ({ page, context }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const shot = async (name: string) => {
      if (shots) await page.screenshot({ path: `${shots}/finish-${look}-${name}.png` });
    };
    const moment = page.getByRole("dialog", { name: "Reward moment" });
    const stage = moment.locator("[data-stage]");
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await completeSetup(page);
    if (look === "dark") {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
    }
    await context.setOffline(true);

    // The first workout: a hop from the start, the first crown on the whole screen, then the rest.
    await train(page);
    await expect(stage).toHaveAttribute("data-stage", "hop");
    await expect(moment.getByRole("img", { name: "Step 1 of 12" })).toBeVisible();
    await expect(stage).toHaveAttribute("data-stage", "crown");
    await page.waitForTimeout(shots ? 1100 : 0);
    await shot("crown");
    await expect(stage).toHaveAttribute("data-stage", "rest");
    await expect(moment).toContainText("Step 1!");
    await expect(moment).toContainText("First workout");
    await page.waitForTimeout(shots ? 900 : 0);
    await shot("crown-rest");
    await moment.getByRole("link", { name: "Back home" }).click();
    await expect(moment).toBeHidden();
    await expect(page.getByRole("img", { name: "Step 1 of 12" })).toBeVisible();

    // The next one is a plain step: the avatar really travels, and a tap skips to the end.
    await age(page);
    await train(page);
    const me = moment.locator(".road-me");
    await expect(me).toBeVisible();
    const from = (await me.boundingBox())!.x;
    await expect.poll(async () => (await me.boundingBox())!.x).toBeGreaterThan(from + 20);
    await shot("hop");
    await expect(stage).toHaveAttribute("data-stage", "hop");
    await stage.click({ position: { x: 20, y: 20 } });
    await expect(stage).toHaveAttribute("data-stage", "rest");
    await expect(moment).toContainText("Step 2!");
    await page.waitForTimeout(shots ? 900 : 0);
    await shot("step");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await expect(moment.getByRole("link", { name: "Back home" })).toBeInViewport({ ratio: 1 });

    await moment.getByRole("button", { name: "Tune next workout" }).click();
    await expect(moment).toBeHidden();
    const sore = page.getByRole("group", { name: "Soreness" }).getByRole("button", { name: "4", exact: true });
    await sore.click();
    await expect(sore).toHaveAttribute("aria-pressed", "true");
    await shot("tune");
    expect(errors).toEqual([]);
  });
}

test("one tap sends a story picture of the session to the share menu, offline (FB-096)", async ({ page, context }) => {
  // A phone with a share menu: remember what it was given.
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = async (data) => {
      const tapped = navigator.userActivation.isActive;
      const file = data!.files![0]!;
      const bitmap = await createImageBitmap(file);
      const url = await new Promise<string>((done) => {
        const r = new FileReader();
        r.onload = () => done(r.result as string);
        r.readAsDataURL(file);
      });
      Object.assign(window, { shared: { name: file.name, size: [bitmap.width, bitmap.height], tapped, url } });
    };
  });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);
  await train(page);
  const moment = page.getByRole("dialog", { name: "Reward moment" });
  await moment.locator("[data-stage]").click({ position: { x: 20, y: 20 } });
  const share = moment.getByRole("button", { name: "Share to story" });
  await expect(moment.locator("[data-stage]")).toHaveAttribute("data-stage", "rest");
  if (shots) await page.waitForTimeout(900).then(() => page.screenshot({ path: `${shots}/story-moment.png` }));
  await share.click();
  const shared = () => page.evaluate(() => (window as unknown as { shared?: { name: string; size: number[]; tapped: boolean; url: string } }).shared);
  await expect.poll(shared).toMatchObject({ name: "side-quest-workout.png", size: [1080, 1920], tapped: true });
  if (shots) (await import("node:fs")).writeFileSync(`${shots}/story-card.png`, Buffer.from((await shared())!.url.split(",")[1]!, "base64"));
});
