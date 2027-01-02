import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-104: build your own plan, offline. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;

test("build a plan offline and start it", async ({ page, context }) => {
  const shot = async (name: string) => {
    if (!shots) return;
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${shots}/${name}.png` });
  };
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await completeSetup(page);
  await context.setOffline(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/today");

  await page.getByRole("button", { name: "Packages", exact: true }).click();
  const picker = page.getByRole("dialog", { name: "Pick a package" });
  await shot("1-packages");
  await picker.getByRole("button", { name: "My plan", exact: true }).click();
  const editor = page.getByRole("dialog", { name: "My plan" });
  await editor.getByRole("button", { name: "+ Add exercise" }).click();
  const search = editor.getByRole("searchbox", { name: "Search exercise or muscle" });
  await search.fill("press");
  await shot("6-search");
  await editor.getByRole("button", { name: "Leg press", exact: true }).click();
  await editor.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toHaveValue("");
  await editor.getByRole("button", { name: "Lat pulldown", exact: true }).click();
  await shot("3-add");
  await editor.getByRole("button", { name: "Done (2)" }).click();
  await editor.getByRole("button", { name: "Move Lat pulldown up" }).click();
  // Nothing runs off the side of a narrow phone.
  expect(await editor.locator(".modal-box").evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  await shot("2-editor");
  await editor.getByRole("button", { name: "Save and use" }).click();

  await expect(editor).toBeHidden();
  await expect(page.getByTestId("brief-title")).toHaveText("My plan");
  await expect(page.getByTestId("package-place")).toHaveText("1 of 1");
  await page.getByTestId("session-card").evaluate((e) => e.scrollIntoView());
  await shot("4-today");
  await page.getByRole("button", { name: "Packages", exact: true }).click();
  await shot("5-saved");
  await picker.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page).toHaveURL(/\/session/);
});
