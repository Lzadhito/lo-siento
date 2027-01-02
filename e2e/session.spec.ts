import { test, expect, type Page } from "@playwright/test";
import { celebrate, completeSetup, startLink } from "./helpers";

/** FB-014: every section is a card on one page. */
const card = (page: Page, name: string) => page.getByRole("article", { name, exact: true });

async function logAllSets(page: Page, name: string) {
  // Strength sets pick "3" reps left, then tap the row's check; carries just tap the check. Rest is skipped.
  const c = card(page, name);
  await expect(c).toBeVisible();
  const next = c.getByRole("button", { name: "Next exercise" });
  const reps = c.getByRole("group", { name: "Reps left" }).getByRole("button", { name: "3", exact: true });
  const check = c.getByRole("button", { name: /^Log set \d+$/ });
  const rest = page.getByRole("timer", { name: "Rest" });
  for (let set = 0; set < 3; set++) {
    await expect(check.or(next)).toBeVisible();
    if (await next.isVisible()) break;
    if (await reps.isVisible()) await reps.click();
    await expect(check).toBeEnabled();
    await check.click();
    // Wait for the app to react: either rest starts or the exercise is complete.
    await expect(rest.or(next)).toBeVisible();
    if (await rest.isVisible()) await page.getByRole("button", { name: "Skip rest" }).click();
  }
  await next.click();
}

async function done(page: Page, section: string, label = "Done, next") {
  await card(page, section).getByRole("button", { name: label }).click();
}

/** The tab bar scrolls the page to a section. */
async function jumpTo(page: Page, name: string) {
  await page.getByRole("tab", { name: new RegExp(`^(done ?)?✓? ?${name}$`) }).click();
  await expect(card(page, name)).toBeInViewport();
}

test("one full session works offline at 390 px", async ({ page, context }) => {
  test.slow(); // a whole workout takes longer than the default 30 s
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);

  await completeSetup(page);
  // FB-023: Home shows the calendar with the start button below; the brief is its own page.
  await expect(page.getByLabel("Calendar")).toBeVisible();
  await page.getByRole("link", { name: startLink }).click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByTestId("brief-title")).toHaveText("Recommended");
  await expect(page.getByTestId("steady-line")).not.toBeEmpty();
  expect(page.viewportSize()?.width).toBe(390);

  // The safety quick check sits on the same page (onboarding already did the screening); Start session runs it.
  await expect(page.getByRole("heading", { name: "Quick check", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Start session" }).click();

  await expect(page.getByRole("heading", { name: "Warm-up, 5 minutes" })).toBeVisible();
  // FB-002: warm-up and core are tabs with a swipeable slide each; both stay in step on a narrow phone.
  await page.setViewportSize({ width: 360, height: 780 });
  const warmupTabs = page.getByRole("tablist", { name: "Warm-up options" });
  const warmupSlides = page.getByRole("region", { name: "Warm-up options" });
  await expect(warmupTabs.getByRole("tab")).toHaveCount(8);
  await warmupTabs.getByRole("tab", { name: "Rowing machine" }).click();
  await expect(warmupSlides.getByText(/keep your back tall/)).toBeInViewport({ ratio: 0.9 });
  await expect(warmupTabs.getByRole("tab", { name: "Rowing machine" })).toHaveAttribute("aria-selected", "true");
  const coreTabs = page.getByRole("tablist", { name: "Core exercises" });
  await page.getByRole("region", { name: "Core exercises" }).evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
  await expect(coreTabs.getByRole("tab", { name: "Bird dog" })).toHaveAttribute("aria-selected", "true");
  // FB-060: the cooldown is a photo carousel too.
  const cooldownTabs = page.getByRole("tablist", { name: "Cooldown moves" });
  await cooldownTabs.getByRole("tab", { name: "Glute stretch" }).click();
  await expect(card(page, "Cooldown").getByRole("img", { name: /^Glute stretch/ })).toBeInViewport({ ratio: 0.9 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.setViewportSize({ width: 390, height: 844 });
  await done(page, "Warm-up");
  await done(page, "Core");

  for (const name of ["Leg press", "Machine chest press", "Chest-supported dumbbell row", "Seated leg curl", "Machine shoulder press", "Standing calf raise", "Seated dumbbell curl"]) {
    await logAllSets(page, name);
  }

  await done(page, "Cardio", "Done");
  await expect(page.getByRole("tab", { name: /Cardio/ })).toHaveClass(/bg-success/);
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(page.getByRole("heading", { name: "Nice work" })).toBeVisible();
  await celebrate(page, "First workout");

  // Next session is B, and the data is still there after a reload with no network.
  await page.getByRole("link", { name: "Back home" }).click();
  await page.reload();
  // Today is marked done on the calendar, and the next brief is Session B (titled Recommended; B has the lat pulldown).
  await expect(page.getByTestId("calendar-note")).toHaveText("Session done ✓");
  await page.getByRole("link", { name: "Done for today ✓" }).click();
  await expect(page.getByTestId("brief-title")).toHaveText("Recommended");
  await expect(page.getByTestId("session-card").getByText("Lat pulldown", { exact: true })).toBeVisible();
  await expect(page.getByTestId("session-card").getByText("Leg press", { exact: true })).toHaveCount(0);
});

test("a missing machine is swapped mid-session, offline", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await completeSetup(page);

  await page.goto("/today");
  await page.getByRole("button", { name: "Start session" }).click();
  await done(page, "Warm-up");
  await done(page, "Core");

  // FB-014: the swap icon opens a dialog with the options straight away.
  await card(page, "Leg press").getByRole("button", { name: "Swap" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Use Goblet squat to bench" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(card(page, "Goblet squat to bench")).toBeVisible();
  await logAllSets(page, "Goblet squat to bench");

  const chest = card(page, "Machine chest press");
  await chest.getByRole("button", { name: "Swap" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Do another exercise first" }).click();
  // The chest press card moves below the row, and the page goes to the row.
  await expect(card(page, "Chest-supported dumbbell row")).toBeInViewport();
  for (const name of ["Chest-supported dumbbell row", "Machine chest press", "Seated leg curl", "Machine shoulder press", "Standing calf raise", "Seated dumbbell curl"]) {
    await logAllSets(page, name);
  }
  await done(page, "Cardio", "Done");
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(page.getByRole("heading", { name: "Nice work" })).toBeVisible();
});

test("weighted exercises can be done in any order, offline (FB-010)", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await completeSetup(page);

  await page.goto("/today");
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByRole("heading", { name: "Warm-up, 5 minutes" })).toBeVisible();
  await done(page, "Warm-up");
  await done(page, "Core");

  // Any section, any order, even back and forth mid-exercise.
  await expect(page.getByRole("navigation", { name: "Sections" }).getByRole("tab")).toHaveCount(12); // warm-up, core, 7 exercises, cardio, cooldown, finish
  await expect(page.getByRole("tab", { name: /Core/ })).toHaveClass(/bg-success/);
  await jumpTo(page, "Seated dumbbell curl");
  await logAllSets(page, "Seated dumbbell curl"); // "Next" goes to the first section not done yet
  await expect(card(page, "Leg press")).toBeInViewport();
  await jumpTo(page, "Seated leg curl");
  const bridge = card(page, "Seated leg curl");
  await bridge.getByRole("group", { name: "Reps left" }).getByRole("button", { name: "3", exact: true }).click();
  await bridge.getByRole("button", { name: "Log set 1" }).click();
  await page.getByRole("button", { name: "Skip rest" }).click();
  await jumpTo(page, "Chest-supported dumbbell row"); // leave the curl half done
  await logAllSets(page, "Chest-supported dumbbell row");
  await logAllSets(page, "Leg press");
  await logAllSets(page, "Machine chest press");
  await expect(bridge).toBeInViewport(); // back to the one left half done
  await expect(bridge.getByRole("button", { name: /^Set 1 logged/ })).toBeVisible();
  await logAllSets(page, "Seated leg curl");
  await logAllSets(page, "Machine shoulder press");
  await logAllSets(page, "Standing calf raise");
  await expect(card(page, "Cardio")).toBeInViewport();
  await done(page, "Cardio", "Done");
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(page.getByRole("heading", { name: "Nice work" })).toBeVisible();
});

test("a short session finishes offline and counts toward the week", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await completeSetup(page);

  await page.getByRole("link", { name: "Short on time? 30-minute version" }).click();
  await expect(page.getByRole("heading", { name: "Short session" })).toBeVisible();
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByRole("heading", { name: "Warm-up, 3 minutes" })).toBeVisible();
  await done(page, "Warm-up");
  await done(page, "Core");
  for (const name of ["Leg press", "Machine chest press", "Chest-supported dumbbell row"]) {
    await logAllSets(page, name);
  }
  // No cardio in the short version: straight to finishing.
  await page.getByRole("button", { name: "Finish session" }).click();
  const recap = page.getByLabel("Session recap");
  await expect(recap).toContainText("1 of 3 days this week");
  await expect(recap).not.toContainText("kg");
  await expect(page.getByRole("button", { name: /story/ }).first()).toBeEnabled();

  await celebrate(page, "Short still counts");
  await page.getByRole("link", { name: "Back home" }).click();
  await expect(page.getByLabel("This week", { exact: true }).getByText("1 of 3 days this week")).toBeVisible();
});

test("Everyday strength is an optional card below the workout, one question at a time, and one fixed Start session button saves it and starts (FB-023)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  await completeSetup(page);
  await page.getByRole("link", { name: startLink }).click();

  const check = page.getByLabel("Everyday strength");
  const start = page.getByRole("button", { name: "Start session" });
  // The button is pinned at the bottom, visible without scrolling.
  await expect(start).toBeInViewport({ ratio: 1 });
  const [checkBox, briefBox] = [await check.boundingBox(), await page.getByTestId("brief-title").boundingBox()];
  expect(checkBox!.y).toBeGreaterThan(briefBox!.y);

  // Optional, in its own card below the workout. Each answer moves to the next question.
  for (const label of ["Carrying a child or groceries", "Sleep", "Back during the day", "Climbing stairs"]) {
    await check.getByRole("group", { name: label }).getByRole("button", { name: "Good" }).click();
  }
  await expect(page.getByRole("button", { name: "Save answers" })).toHaveCount(0);
  await start.click();
  await expect(page.getByRole("heading", { name: "Warm-up, 5 minutes" })).toBeVisible();

  // (That the answers are saved is covered in progress.test.tsx; with the session open, Today shows Resume instead.)
  await page.goto("/today");
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(360);
});

test("the swap sheet sits at the bottom of the screen, and a typed weight and one set fewer work at 360 px (FB-031, FB-034, FB-035, FB-036)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  await completeSetup(page);
  await page.goto("/today");
  await page.getByRole("button", { name: "Start session" }).click();
  const legs = card(page, "Leg press");
  const swap = legs.getByRole("button", { name: "Swap" });
  // Polled: the card pops in from 92% size.
  await expect.poll(async () => Math.round((await swap.boundingBox())!.height)).toBe(44);
  await swap.click();

  // The card's pop animation used to trap the sheet inside the card.
  const sheet = page.getByRole("dialog").locator(".modal-box");
  await expect.poll(async () => { const b = (await sheet.boundingBox())!; return [b.x, b.width, Math.round(b.y + b.height)]; }).toEqual([0, 360, 700]);
  await page.getByLabel("Muscle group").selectOption("Chest");
  await page.getByRole("dialog").getByRole("button", { name: "Use Dumbbell floor press" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const press = card(page, "Dumbbell floor press");
  await press.getByLabel("Set 1 weight in kg").fill("7,5");
  await press.getByRole("button", { name: "Log set 1" }).click();
  await expect(press.getByRole("button", { name: /^Set 1 logged/ })).toBeVisible();
  await expect(press.getByRole("button", { name: /^Set 1 logged: 7.5 kg/ })).toBeVisible();
  await press.getByRole("button", { name: "Remove a set" }).click();
  await expect(press.getByText("All sets done.")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("the quick check is icons that fit a 360 px phone, and the legend sheet explains them over the whole screen (FB-038)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  await completeSetup(page);
  await page.getByRole("link", { name: startLink }).click();

  // A real tap on the icon, not on the hidden checkbox. It also waits until the card has stopped moving.
  await page.getByRole("group", { name: "How's your body?" }).locator("label").first().click();
  await expect(page.getByTestId("check-picked")).toHaveText("Picked: Knee hurts");

  const signs = page.getByRole("group", { name: "Any of these today?" }).locator("label");
  const boxes = await signs.evaluateAll((all) => all.map((l) => l.getBoundingClientRect().toJSON() as DOMRect));
  expect(boxes).toHaveLength(5);
  for (const b of boxes) {
    expect(b.y).toBe(boxes[0]!.y);
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
  }

  await page.getByRole("button", { name: "What the icons mean" }).click();
  const legend = page.getByRole("dialog", { name: "What the icons mean" });
  await expect(legend.getByText("Leg exercises sit out.")).toBeVisible();
  expect(await legend.boundingBox()).toMatchObject({ x: 0, y: 0, width: 360, height: 700 });
  await page.keyboard.press("Escape");
  await expect(legend).toBeHidden();
  await expect(page.getByLabel("Knee hurts")).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

for (const theme of ["light", "dark"] as const) {
  test(`the rest bar spans the bottom of a 360 px phone and a checked set can be corrected, ${theme} (FB-041, FB-042)`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 700 });
    await page.goto("/");
    await completeSetup(page);
    if (theme === "dark") {
      await page.goto("/settings");
      await page.getByLabel("Dark mode").check();
    }
    await page.goto("/today");
    await page.getByRole("button", { name: "Start session" }).click();
    const legs = card(page, "Leg press");
    await legs.getByRole("button", { name: "Log set 1" }).click();

    const rest = page.getByRole("timer", { name: "Rest" });
    const atBottom = async () => { const b = (await rest.boundingBox())!; return [b.x, b.width, Math.round(b.y + b.height)]; };
    await expect.poll(atBottom).toEqual([0, 360, 700]);
    // It stays there on the way to another section, and doesn't cover the end of the page.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(atBottom).toEqual([0, 360, 700]);
    const finish = (await card(page, "Finish").boundingBox())!;
    expect(finish.y + finish.height).toBeLessThanOrEqual((await rest.boundingBox())!.y);

    // Wrong kg and reps: tap the checked set, fix both, save.
    const set1 = legs.getByRole("button", { name: /^Set 1 logged/ });
    // Polled: the card pops in from 92% size.
    await expect.poll(async () => Math.round((await set1.boundingBox())!.height)).toBeGreaterThanOrEqual(44);
    await set1.click();
    const edit = legs.getByRole("group", { name: "Edit set 1" });
    await edit.getByLabel("Set 1 weight in kg").fill("32,5");
    await edit.getByRole("button", { name: "Fewer reps" }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${theme}-edit.png` });
    await edit.getByRole("button", { name: "Save" }).click();
    await expect(legs.getByRole("button", { name: "Set 1 logged: 32.5 kg, 9 reps. Edit" })).toBeVisible();
    // The sets still to log follow the corrected weight.
    await expect(rest).toContainText("Next: set 2 at 32.5 kg");
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${theme}-rest.png` });
    await rest.getByRole("button", { name: "Skip rest" }).click();
    await expect(rest).toHaveCount(0);

    // FB-046: every set still to log has its own weight, and a change goes to the ones after it.
    await legs.getByRole("button", { name: "Add a set" }).click();
    await legs.getByRole("button", { name: "Set 3 heavier" }).click();
    await expect(legs.getByLabel("Set 2 weight in kg")).toHaveValue("32.5");
    await expect(legs.getByLabel("Set 3 weight in kg")).toHaveValue("35");
    // FB-047: kg, reps and ✓ of the current set share one line, with air between the round buttons, most of it between kg and reps.
    const parts = await Promise.all(["Set 2 lighter", "Set 2 heavier", "Fewer reps", "More reps", "Log set 2"].map((name) => legs.getByRole("button", { name, exact: true }).boundingBox()));
    const middle = (b: { y: number; height: number }) => b.y + b.height / 2;
    for (const [i, b] of parts.entries()) {
      expect(Math.abs(middle(b!) - middle(parts[0]!))).toBeLessThanOrEqual(1);
      expect(Math.abs(b!.width - b!.height)).toBeLessThanOrEqual(1);
      if (i > 0) expect(b!.x - (parts[i - 1]!.x + parts[i - 1]!.width)).toBeGreaterThanOrEqual(i === 2 ? 28 : i === 4 ? 12 : 16);
    }
    // The tap area is bigger than the circle: a tap 7 px above it still counts.
    const plus = legs.getByRole("button", { name: "More reps" });
    await plus.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 300));
    const more = (await plus.boundingBox())!;
    await page.mouse.click(more.x + more.width / 2, more.y - 7);
    await expect(legs.getByRole("list", { name: "Sets" }).getByText("11 reps")).toBeVisible();
    await legs.getByRole("button", { name: "Fewer reps" }).click();
    await legs.getByLabel("Set 2 weight in kg").fill("122.5");
    expect(await legs.getByLabel("Set 2 weight in kg").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await legs.getByLabel("Set 2 weight in kg").fill("32.5");
    await legs.getByLabel("Set 2 weight in kg").blur();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    if (process.env.SHOTS) {
      await legs.getByRole("list", { name: "Sets" }).evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 220));
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${process.env.SHOTS}/${theme}-kg.png` });
    }
    await legs.getByRole("button", { name: "Remove a set" }).click();

    // FB-043: the theme's ink outline used to hide the green one on a finished exercise.
    const line = (name: string) => card(page, name).evaluate((el) => getComputedStyle(el).borderTopColor);
    const open = await line("Machine chest press");
    // FB-071: half done is yellow, not the plain outline of a section not started.
    const yellow = "oklch(0.86 0.17 92)";
    expect(await line("Leg press")).toBe(yellow);
    expect(open).not.toBe(yellow);
    await legs.getByRole("button", { name: "Log set 2" }).click();
    await expect(legs.getByText("All sets done.")).toBeVisible();
    expect(await line("Leg press")).toBe(theme === "dark" ? "oklch(0.76 0.14 155)" : "oklch(0.56 0.14 155)");
    expect(await line("Machine chest press")).toBe(open);
    expect(await legs.evaluate((el) => getComputedStyle(el).boxShadow)).toContain(await line("Leg press"));
    if (process.env.SHOTS) {
      await legs.getByRole("button", { name: "Next exercise" }).scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy(0, 260));
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${process.env.SHOTS}/${theme}-done.png` });
    }
  });
}
