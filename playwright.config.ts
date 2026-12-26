import { defineConfig, devices } from '@playwright/test';

// Runs against the built apps: pnpm build:docs && pnpm build:courses first.
export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { ...devices['Desktop Chrome'] },
  projects: [
    { name: 'docs', testMatch: 'docs.spec.ts', use: { baseURL: 'http://localhost:4331' } },
    { name: 'courses', testMatch: 'courses.spec.ts', use: { baseURL: 'http://localhost:4332' } },
  ],
  // --ignore-lock keeps the preview in the foreground, so Playwright can stop it.
  webServer: [
    {
      command: 'pnpm --filter docs exec astro preview --port 4331 --ignore-lock',
      url: 'http://localhost:4331',
    },
    {
      command: 'pnpm --filter courses exec astro preview --port 4332 --ignore-lock',
      url: 'http://localhost:4332',
    },
  ],
});
