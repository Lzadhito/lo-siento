import { test, expect } from "@playwright/test";

test("hello screen loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Lo Siento" })).toBeVisible();
});
