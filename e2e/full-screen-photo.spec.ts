import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-069: a tap on a workout photo opens it full screen, offline. SHOTS=dir saves screenshots for review.
test("workout photos open full screen (FB-069)", async ({ page, context }) => {
  const shot = async (name: string) => {
    if (!process.env.SHOTS) return;
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
  };
  await page.setViewportSize({ width: 360, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);

  await page.goto("/today");
  await page.getByTestId("session-picker").getByRole("radio", { name: "Legs & glutes" }).check();
  await page.getByTestId("session-carousel").getByRole("button", { name: /, full screen$/ }).first().click();
  const viewer = page.locator("dialog[open]");
  const fills = async (width: number, height: number) => {
    await expect.poll(() => viewer.boundingBox()).toEqual({ x: 0, y: 0, width, height });
    await expect.poll(() => viewer.locator("img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  };
  await fills(360, 760);
  await viewer.getByRole("button", { name: "Close photo" }).click();
  await expect(viewer).toHaveCount(0);

  await page.getByRole("button", { name: "Start session" }).click();
  const card = page.getByRole("article", { name: "Leg press", exact: true });
  await card.scrollIntoViewIfNeeded();
  // The tap target covers the photo at its full size in the card.
  await expect.poll(async () => (await card.getByRole("button", { name: "Leg press, full screen" }).boundingBox())!.width).toBeGreaterThan(250);
  await shot("1-session");
  await card.getByRole("button", { name: "Leg press, full screen" }).click();
  await fills(360, 760);
  await shot("2-portrait");
  // Turning the phone makes the photo as big as it gets.
  await page.setViewportSize({ width: 760, height: 360 });
  await fills(760, 360);
  await shot("3-landscape");
  await page.setViewportSize({ width: 360, height: 760 });
  // A tap on the photo itself closes it and leaves the workout open.
  await viewer.click({ position: { x: 180, y: 380 } });
  await expect(viewer).toHaveCount(0);
  await expect(card).toBeVisible();

  // Above the swap sheet; Escape (Android's back) closes only the photo.
  await card.getByRole("button", { name: "Swap" }).click();
  const sheet = page.getByRole("dialog", { name: "Swap Leg press" });
  await shot("5-swap-sheet");
  await sheet.getByRole("button", { name: /, full screen$/ }).first().click();
  await fills(360, 760);
  await shot("4-from-swap");
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: "Close", exact: true }).click();

  const core = page.getByRole("article", { name: "Core", exact: true });
  await core.getByRole("button", { name: "Swap core" }).click();
  await shot("6-swap-core");
  await page.getByRole("dialog", { name: "Swap core" }).getByRole("button", { name: /, full screen$/ }).first().click();
  await fills(360, 760);
});
