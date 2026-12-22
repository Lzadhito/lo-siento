import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { completeSetup } from "./helpers";

test("download my data works offline and has my profile (FB-005)", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await completeSetup(page);

  await page.goto("/settings");
  // FB-007/008: notifications need an account; without one the card just says so.
  await expect(page.getByLabel("Notifications")).toContainText("Sign in");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my data" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^side-quest-\d{4}-\d{2}-\d{2}\.json$/);
  const data = JSON.parse(await readFile((await file.path())!, "utf8"));
  expect(data.app).toBe("side-quest");
  expect(data.tables.profiles).toHaveLength(1);
  await expect(page.getByRole("status").filter({ hasText: "Saved to your downloads." })).toBeVisible();
});
