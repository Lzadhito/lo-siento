import { test, expect } from "@playwright/test";
import { celebrate, completeSetup } from "./helpers";

// FB-026: log a class offline. SHOTS=dir saves screenshots for review, SHOTS_DARK=1 in the dark theme.
const shots = process.env.SHOTS;
const look = process.env.SHOTS_DARK ? "dark" : "light";

test.use({ deviceScaleFactor: shots ? 2 : 1 });

test("log a Spin class offline: it counts, shows on the calendar and shapes the suggestion (FB-026)", async ({ page, context }) => {
  const shot = async (name: string) => {
    if (!shots) return;
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${shots}/${look}-${name}.png` });
  };
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  if (look === "dark") {
    await page.goto("/settings");
    await page.getByLabel("Dark mode").check();
  }
  await context.setOffline(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/today");
  // FB-056: a sport or a class is picked on top of Today and logged right there.
  const picker = page.getByRole("radiogroup", { name: "What are you doing today?" });
  await picker.getByRole("radio", { name: "Padel" }).check({ force: true });
  await expect(page.getByRole("heading", { name: "Padel" })).toBeVisible();
  await shot("padel");
  await picker.getByRole("radio", { name: "Spin" }).check({ force: true });
  const sheet = page.getByRole("form", { name: "Log an activity" });
  await expect(sheet.getByRole("checkbox", { name: "Legs" })).toBeChecked();
  await sheet.getByRole("radio", { name: "Hard" }).check();
  await shot("sheet");
  await sheet.getByRole("button", { name: "Save" }).click();

  await celebrate(page, "First workout");
  await expect(page.getByText("1 of 3 this week")).toBeVisible();
  const calendar = page.getByLabel("Calendar");
  await expect(calendar.getByTestId("calendar-note")).toHaveText("Activity done ✓");
  await expect(calendar.getByRole("list", { name: "Classes" })).toContainText("60 min · Hard · Legs");
  await page.waitForTimeout(shots ? 4000 : 0); // the toast has gone from the picture
  await shot("home");

  await page.goto("/today");
  await expect(page.getByTestId("class-tip")).toContainText("Spin worked your legs today. Upper body is a good pick today.");
  await page.getByTestId("class-tip").scrollIntoViewIfNeeded();
  await shot("suggestion");
  await page.getByRole("button", { name: "Use it" }).click();
  await expect(page.getByTestId("brief-title")).toHaveText("Upper body");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("the class sheet covers the screen when opened from the calendar card on Home", async ({ page }) => {
  await page.goto("/");
  await completeSetup(page);
  await page.getByRole("button", { name: "Add an activity" }).click();
  const sheet = page.getByRole("dialog", { name: "Log an activity" });
  await expect(sheet).toBeVisible();
  // A card keeps a transform after its pop animation, which would trap a fixed sheet inside it.
  await expect.poll(async () => await sheet.boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize()! });
  await sheet.getByRole("radio", { name: "Yoga" }).check();
  await sheet.getByRole("radio", { name: "Easy" }).check();
  await sheet.getByRole("button", { name: "Save" }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByLabel("Calendar").getByRole("list", { name: "Classes" })).toContainText("Yoga");
});
