import { expect, type Page, test } from '@playwright/test';

const course = '/courses/getting-started/';

test('search finds a lesson by its title', async ({ page }) => {
  await page.goto('/courses/');
  await page.keyboard.press('ControlOrMeta+k');
  await page.getByRole('searchbox').fill('welcome');
  await expect(page.locator('.search-result-item').first()).toBeVisible();
});

test('the course starts with the welcome lesson', async ({ page }) => {
  await page.goto(course);
  await page.getByRole('link', { name: 'Start Course' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome');
});

test('completing a lesson shows up in every progress display', async ({ page }) => {
  await page.goto(`${course}getting-started-components/`);
  await expect(page.locator('.lesson-link.completed')).toHaveCount(0);

  await page.getByRole('button', { name: 'Mark as Complete' }).click();
  await expect(page.getByRole('link', { name: 'Next Lesson' })).toBeVisible();
  await expect(page.locator('.lesson-link.completed')).toHaveCount(1);
  await expect(page.locator('.progress-text')).toHaveText('1 of 5 completed');

  await page.goto(course);
  await expect(page.locator('[data-progress-label]')).toHaveText('1 / 5 (20%)');

  await page.goto('/');
  await expect(page.locator('[data-progress-label]')).toHaveText('1 / 5 lessons (20%)');
});

async function answer(page: Page, options: number[]) {
  for (const [question, option] of options.entries()) {
    await page.locator(`[data-question-index="${question}"] input`).nth(option).check();
  }
}

test('a quiz scores correct answers and resets on "Try Again"', async ({ page }) => {
  await page.goto(`${course}ai-assistant-intro/`);
  await answer(page, [1, 2, 2]);
  await page.getByRole('button', { name: 'Check Answers' }).click();
  await expect(page.locator('[data-result]')).toHaveText('Result: 3 of 3 correct (100%)');

  await page.getByRole('button', { name: 'Try Again' }).click();
  await expect(page.locator('.quiz-container input:checked')).toHaveCount(0);
  await expect(page.locator('[data-result]')).toBeHidden();

  await answer(page, [0, 2, 2]);
  await page.getByRole('button', { name: 'Check Answers' }).click();
  await expect(page.locator('[data-result]')).toHaveText('Result: 2 of 3 correct (67%)');
  await expect(page.locator('[data-feedback-content]').first()).toContainText(
    'The correct answer is: Retrieval-Augmented Generation'
  );
});
