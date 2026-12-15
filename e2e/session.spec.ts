import { test, expect, type Page } from "@playwright/test";
import { completeSetup } from "./helpers";

async function logAllSets(page: Page) {
  // Strength sets answer "how many more could you do?" with 3; carries use "Log set". Rest is skipped.
  const next = page.getByRole("button", { name: "Next exercise" });
  const rest = page.getByRole("timer");
  const reps = page.getByRole("group", { name: "Reps left" }).getByRole("button", { name: "3", exact: true });
  const timed = page.getByRole("button", { name: "Log set" });
  for (let set = 0; set < 3; set++) {
    await expect(reps.or(timed).or(next)).toBeVisible();
    if (await next.isVisible()) break;
    await (await reps.isVisible() ? reps : timed).click();
    // Wait for the app to react: either rest starts or the exercise is complete.
    await expect(rest.or(next)).toBeVisible();
    if (await rest.isVisible()) await page.getByRole("button", { name: "Skip rest" }).click();
  }
  await next.click();
}


/** FB-010: before each weighted exercise (while 2+ are left) the app asks "What's next?". Pick `name`. */
async function goTo(page: Page, name: string) {
  const heading = page.getByRole("heading", { name, exact: true });
  const pick = page.getByRole("heading", { name: "What's next?" });
  await expect(heading.or(pick)).toBeVisible();
  if (await pick.isVisible()) await page.getByRole("list", { name: "Exercises left" }).getByRole("button", { name: new RegExp(`^${name}`) }).click();
  await expect(heading).toBeVisible();
}

test("one full session works offline at 390 px", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);

  await completeSetup(page);
  await expect(page.getByText("Today: Session A")).toBeVisible();
  await expect(page.getByTestId("steady-line")).not.toBeEmpty();
  expect(page.viewportSize()?.width).toBe(390);

  await page.getByRole("link", { name: "Start session" }).click();
  await expect(page.getByRole("heading", { name: "Quick check first" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "Warm-up, 5 minutes" })).toBeVisible();
  await page.getByRole("button", { name: "Done, next" }).click();
  await expect(page.getByRole("heading", { name: "Core" })).toBeVisible();
  await page.getByRole("button", { name: "Done, next" }).click();

  for (const name of ["Leg press", "Machine chest press", "Lat pulldown", "Glute bridge", "Farmer carry"]) {
    await goTo(page, name);
    await logAllSets(page);
  }

  await page.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: "A little" }).click();
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(page.getByRole("heading", { name: "Nice work" })).toBeVisible();

  // Next session is B, and the data is still there after a reload with no network.
  await page.getByRole("link", { name: "Back home" }).click();
  await page.reload();
  await expect(page.getByText("Today: Session B")).toBeVisible();
});

test("a missing machine is swapped mid-session, offline", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await completeSetup(page);

  await page.getByRole("link", { name: "Start session" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Done, next" }).click();
  await page.getByRole("button", { name: "Done, next" }).click();

  await goTo(page, "Leg press");
  await page.getByRole("button", { name: "Can't find it" }).click();
  await page.getByRole("button", { name: "Use Goblet squat to bench" }).click();
  await expect(page.getByRole("heading", { name: "Goblet squat to bench" })).toBeVisible();
  await logAllSets(page);

  await goTo(page, "Machine chest press");
  await page.getByRole("button", { name: "Swap" }).click();
  await page.getByRole("button", { name: "Someone's using it" }).click();
  await page.getByRole("button", { name: "Do another exercise first" }).click();
  await expect(page.getByRole("heading", { name: "Lat pulldown" })).toBeVisible();
  for (const name of ["Lat pulldown", "Machine chest press", "Glute bridge", "Farmer carry"]) {
    await goTo(page, name);
    await logAllSets(page);
  }
  await page.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: "A little" }).click();
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(page.getByRole("heading", { name: "Nice work" })).toBeVisible();
});

test("weighted exercises can be done in any order, offline (FB-010)", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await completeSetup(page);

  await page.getByRole("link", { name: "Start session" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  // Warm-up and core stay first.
  await expect(page.getByRole("heading", { name: "Warm-up, 5 minutes" })).toBeVisible();
  await page.getByRole("button", { name: "Done, next" }).click();
  await page.getByRole("button", { name: "Done, next" }).click();

  // Then every weighted exercise is picked by the person, in any order.
  const left = page.getByRole("list", { name: "Exercises left" });
  await expect(left.getByRole("button")).toHaveCount(5);
  await expect(left.getByRole("button").first()).toContainText("Suggested");
  for (const name of ["Farmer carry", "Lat pulldown", "Glute bridge", "Leg press", "Machine chest press"]) {
    await goTo(page, name);
    await logAllSets(page);
  }
  // Cardio stays last.
  await page.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: "A little" }).click();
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
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Warm-up, 3 minutes" })).toBeVisible();
  await page.getByRole("button", { name: "Done, next" }).click();
  await page.getByRole("button", { name: "Done, next" }).click();
  for (const name of ["Leg press", "Machine chest press", "Lat pulldown"]) {
    await goTo(page, name);
    await logAllSets(page);
  }
  // No cardio in the short version: straight to finishing.
  await page.getByRole("button", { name: "A little" }).click();
  await page.getByRole("button", { name: "Finish session" }).click();
  const recap = page.getByLabel("Session recap");
  await expect(recap).toContainText("1 of 3 this week");
  await expect(recap).not.toContainText("kg");
  await expect(page.getByRole("button", { name: "Share" })).toHaveCount(0);

  await page.getByRole("link", { name: "Back home" }).click();
  await expect(page.getByText("1 of 3 this week")).toBeVisible();
});
