import { test, expect } from "@playwright/test";

test("one-page onboarding fits 360 px, keeps answers offline, and ends on the first-session card", async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);

  const go = page.getByRole("button", { name: "Let's go" });
  const fits = async () => {
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(360);
  };

  await expect(page.getByRole("heading", { name: "Hey, welcome!" })).toBeVisible();
  await fits();
  // Everything missing: the messages fit next to each other too.
  await go.click();
  await expect(page.getByText("Pick at least one day")).toBeVisible();
  await expect(page.getByLabel("Name")).toBeFocused();
  await fits();

  await page.getByLabel("Name").fill("Sari");
  await page.getByLabel("Birth year").fill("1993");
  // Short answers share a row.
  const [name, year] = [await page.getByLabel("Name").boundingBox(), await page.getByLabel("Birth year").boundingBox()];
  expect(year!.x).toBeGreaterThan(name!.x + name!.width);
  await page.getByRole("button", { name: "Female" }).click();
  await expect(page.getByLabel("Pregnant or breastfeeding")).not.toBeChecked();

  // Closed halfway: the answers are still there, even offline.
  await page.reload();
  await expect(page.getByLabel("Name")).toHaveValue("Sari");
  await expect(page.getByRole("button", { name: "Female" })).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Height (cm)").fill("155");
  await page.getByLabel("Weight (kg)").fill("62");
  for (const day of ["Tue", "Sat"]) await page.getByRole("button", { name: day, exact: true }).click();
  await page.getByRole("button", { name: "Back problems" }).click();
  await expect(page.getByText("isn't medical advice")).toBeVisible();
  await page.getByLabel("Remind me at").selectOption("18");
  await page.getByLabel("3rd workout treat").fill("New socks");
  await fits();
  await go.click();

  const first = page.getByLabel("First session");
  await expect(first.getByRole("link", { name: "Start your first session" })).toBeVisible();
  await fits();
  await expect(page.getByTestId("path-next")).toHaveText("3 more to: New socks");
  // Onboarding answered the screening, so the session opens with the everyday check only.
  await page.goto("/today");
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByRole("heading", { name: "Quick check", exact: true })).toBeVisible();
});
