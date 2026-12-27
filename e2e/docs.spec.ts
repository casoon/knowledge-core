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

test('search dialog covers the page and closes by a click outside', async ({ page }) => {
  await page.goto('/docs/');
  const button = page.getByRole('button', { name: 'Search... (⌘K)' });
  await button.click();
  const dialog = page.getByRole('dialog', { name: 'Search' });
  await expect(dialog).toBeVisible();
  await page.mouse.click(20, 600);
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
});

test('the chosen theme survives a page change and a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/docs/getting-started/installation/');
  const html = page.locator('html');
  await expect(html).not.toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Toggle theme' }).click();
  await expect(html).toHaveClass(/dark/);
  await page.getByRole('link', { name: 'Project Structure' }).first().click();
  await expect(page).toHaveURL(/\/structure\/$/);
  await expect(html).toHaveClass(/dark/);
  await page.reload();
  await expect(html).toHaveClass(/dark/);
});

test('sidebar groups are collapsed unless they contain the current page', async ({ page }) => {
  const group = (label: string) =>
    page.locator('aside details', { has: page.locator(`summary:has-text("${label}")`) }).last();

  await page.goto('/docs/getting-started/installation/');
  await expect(group('Getting Started')).toHaveAttribute('open');
  await expect(group('Guides')).not.toHaveAttribute('open');

  await page.goto('/docs/guides/creating-content/');
  await expect(group('Guides')).toHaveAttribute('open');
});

for (const width of [320, 360, 390]) {
  test(`menu button and page list are reachable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/docs/getting-started/installation/');

    const box = await page.locator('#mobile-menu-button').boundingBox();
    expect(box && box.x + box.width).toBeLessThanOrEqual(width);

    await page.getByText('Browse pages').click();
    await page.locator('[data-sidebar-mobile] summary', { hasText: 'Guides' }).click();
    await page.locator('[data-sidebar-mobile] a[href="/docs/guides/creating-content/"]').click();
    await expect(page).toHaveURL(/\/docs\/guides\/creating-content\/$/);
  });
}
