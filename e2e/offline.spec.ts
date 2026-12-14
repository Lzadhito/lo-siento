import { expect, test } from '@playwright/test';

test('opens offline at 390 px without sideways scroll', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByText('Today')).toBeVisible();

  // Wait until the service worker controls the page (shell is cached).
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await context.setOffline(true);
  await page.reload();

  await expect(page.getByText('Today')).toBeVisible();
  const noSideways = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  expect(noSideways).toBe(true);
  await page.screenshot({ path: 'test-results/offline-home.png' });
});
