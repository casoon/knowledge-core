import { expect, test } from '@playwright/test';

test('search finds a page and opens it', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/docs/getting-started/overview/');
  await page.getByRole('button', { name: 'Search documentation' }).click();
  await page.getByRole('searchbox').fill('installation');
  const result = page.locator('.search-result-item', { hasText: 'Installation' }).first();
  await expect(result).toBeVisible();
  await result.click();
  await expect(page).toHaveURL(/\/docs\//);
  expect(errors).toEqual([]);
});

for (const width of [320, 360, 390]) {
  test(`menu button and page list are reachable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/docs/getting-started/installation/');

    const box = await page.locator('#mobile-menu-button').boundingBox();
    expect(box && box.x + box.width).toBeLessThanOrEqual(width);

    await page.getByText('Browse pages').click();
    await page.locator('[data-sidebar-mobile] summary', { hasText: 'Guides' }).click();
    await page.locator('[data-sidebar-mobile] a[href="/docs/guides/ai-chat/"]').click();
    await expect(page).toHaveURL(/\/docs\/guides\/ai-chat\/$/);
  });
}
