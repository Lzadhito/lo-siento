import { test, expect } from "@playwright/test";

test("app shell and deep links load offline after one visit", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Reload once online so the page is controlled by the service worker.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Lo Siento" })).toBeVisible();

  await context.setOffline(true);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Lo Siento" })).toBeVisible();

  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
});

test("makes no requests to other hosts", async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const foreign: string[] = [];
  page.on("request", (req) => {
    const url = req.url();
    if (!url.startsWith(origin) && !url.startsWith("data:") && !url.startsWith("blob:")) foreign.push(url);
  });

  await page.goto("/");
  const dock = page.getByRole("navigation", { name: "Main" });
  await dock.getByRole("link", { name: "Profile" }).click();
  await dock.getByRole("link", { name: "Settings" }).click();
  await page.goto("/nowhere");
  await expect(page.getByRole("heading", { name: "Nothing here" })).toBeVisible();

  expect(foreign).toEqual([]);
});
