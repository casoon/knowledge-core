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

  await page.goto('/docs/guides/ai-chat/');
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
    await page.locator('[data-sidebar-mobile] a[href="/docs/guides/ai-chat/"]').click();
    await expect(page).toHaveURL(/\/docs\/guides\/ai-chat\/$/);
  });
}

test('chat keeps answering in a long conversation and closes with Escape', async ({ page }) => {
  // The worker rejects more than ten history messages, like the real one.
  await page.route('**/chat', async (route) => {
    const { message, history } = route.request().postDataJSON();
    const headers = { 'Access-Control-Allow-Origin': '*' };
    if (history.length > 10) return route.fulfill({ status: 400, headers });
    const text = `Answer to ${message}\n\`\`\`bash\npnpm dev\n\`\`\``;
    return route.fulfill({
      headers,
      contentType: 'text/event-stream',
      body: `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\ndata: [DONE]\n\n`,
    });
  });

  await page.goto('/docs/getting-started/overview/');
  const trigger = page.locator('#chat-trigger');
  test.skip((await trigger.count()) === 0, 'Build with PUBLIC_CHAT_ENDPOINT to test the chat.');
  await trigger.click();

  const lastMessage = page.locator('#chat-messages > div').last();
  for (let i = 1; i <= 8; i++) {
    await page.locator('#chat-input').fill(`question ${i}`);
    await page.keyboard.press('Enter');
    await expect(lastMessage).toContainText(`Answer to question ${i}`);
  }
  await expect(lastMessage.locator('pre')).toHaveText('pnpm dev\n');

  await page.keyboard.press('Escape');
  await expect(page.locator('#chat-panel')).toBeHidden();
  await expect(trigger).toBeFocused();
});
