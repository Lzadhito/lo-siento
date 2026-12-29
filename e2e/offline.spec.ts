import { test, expect, type Page } from "@playwright/test";
import { completeSetup, startLink } from "./helpers";
import { exerciseMedia, photosFor } from "../src/content/media";

async function visitOnceOnline(page: Page) {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Reload once online so the page is controlled by the service worker.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Your throne is waiting" })).toBeVisible();
}

test("app shell and deep links load offline after one visit", async ({ page, context }) => {
  await visitOnceOnline(page);
  await context.setOffline(true);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Your throne is waiting" })).toBeVisible();

  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Your throne is waiting" })).toBeVisible();
});

test("profile setup works offline and survives a reload", async ({ page, context }) => {
  await visitOnceOnline(page);
  await context.setOffline(true);

  await completeSetup(page);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Side Quest" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();

  await page.getByRole("button", { name: "Profile and settings" }).click();
  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await page.getByRole("link", { name: "My details" }).click();
  await expect(page.getByLabel("Nickname")).toHaveValue("Budi");
  await expect(page.getByLabel("Height (cm)")).toHaveValue("167");
  await expect(page.getByLabel("Weight (kg)")).toHaveValue("76");
  await expect(page.getByLabel("Birth year")).toHaveValue("1990");
});

test("makes no requests to other hosts through a full setup", async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const foreign: string[] = [];
  page.on("request", (req) => {
    const url = req.url();
    if (!url.startsWith(origin) && !url.startsWith("data:") && !url.startsWith("blob:")) foreign.push(url);
  });

  await page.goto("/");
  await completeSetup(page);
  const tabs = page.getByRole("navigation", { name: "Journey" });
  await tabs.getByRole("link", { name: "Food" }).click();
  await tabs.getByRole("link", { name: "Home", exact: true }).click();
  await page.getByRole("link", { name: startLink }).click();
  await page.getByRole("button", { name: "Profile and settings" }).click();
  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await page.getByRole("button", { name: "Profile and settings" }).click();
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await page.goto("/nowhere");
  await expect(page.getByRole("heading", { name: "Nothing here" })).toBeVisible();

  expect(foreign).toEqual([]);
});

test("every exercise photo is precached and loads offline", async ({ page, context }) => {
  await visitOnceOnline(page);
  await context.setOffline(true);

  const urls = Object.keys(exerciseMedia).flatMap((id) => {
    const p = photosFor(id);
    return p ? [p.start, p.end] : [];
  });
  expect(urls.length).toBeGreaterThan(40);
  const results = await page.evaluate(async (list) => {
    const out: string[] = [];
    for (const url of list) {
      const res = await fetch(url).catch(() => null);
      const type = res?.headers.get("content-type") ?? "";
      if (!res?.ok || !type.startsWith("image/")) out.push(`${url} ${res?.status ?? "no response"} ${type}`);
    }
    return out;
  }, urls);
  expect(results).toEqual([]);
});
