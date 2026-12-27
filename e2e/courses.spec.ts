import { expect, type Locator, test } from '@playwright/test';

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
  await expect(page.locator('.progress-text')).toHaveText('1 of 4 completed');

  await page.goto(course);
  await expect(page.locator('[data-progress-label]')).toHaveText('1 / 4 (25%)');

  await page.goto('/');
  await expect(page.locator('[data-progress-label]')).toHaveText('1 / 4 lessons (25%)');
});

async function answer(quiz: Locator, options: number[]) {
  for (const [question, option] of options.entries()) {
    await quiz.locator(`[data-question-index="${question}"] input`).nth(option).check();
  }
}

test('a quiz scores correct answers and resets on "Try Again"', async ({ page }) => {
  await page.goto(`${course}getting-started-quiz/`);
  const quiz = page.locator('.quiz-container').first();
  await answer(quiz, [1, 2, 2, 1]);
  await quiz.getByRole('button', { name: 'Check Answers' }).click();
  await expect(quiz.locator('[data-result]')).toHaveText('Result: 4 of 4 correct (100%)');

  await quiz.getByRole('button', { name: 'Try Again' }).click();
  await expect(quiz.locator('input:checked')).toHaveCount(0);
  await expect(quiz.locator('[data-result]')).toBeHidden();

  await answer(quiz, [0, 2, 2, 1]);
  await quiz.getByRole('button', { name: 'Check Answers' }).click();
  await expect(quiz.locator('[data-result]')).toHaveText('Result: 3 of 4 correct (75%)');
  await expect(quiz.locator('[data-feedback-content]').first()).toContainText(
    'The correct answer is: Astro'
  );
});
