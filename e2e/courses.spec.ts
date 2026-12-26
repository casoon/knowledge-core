import { expect, test } from '@playwright/test';

test('search finds a lesson by its title', async ({ page }) => {
  await page.goto('/courses/');
  await page.keyboard.press('ControlOrMeta+k');
  await page.getByRole('searchbox').fill('welcome');
  await expect(page.locator('.search-result-item').first()).toBeVisible();
});
