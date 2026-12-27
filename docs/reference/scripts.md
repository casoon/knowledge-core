---
title: Root scripts
description: Every script in the root package.json, grouped by purpose.
order: 1
---

## Develop

| Script             | Runs                                                 |
| ------------------ | ---------------------------------------------------- |
| `pnpm dev`         | both sites in parallel |
| `pnpm dev:docs`    | the docs site on port 4321                           |
| `pnpm dev:courses` | the courses site on port 4322                        |

## Build and preview

| Script                 | Runs                                             |
| ---------------------- | ------------------------------------------------ |
| `pnpm build`           | `build:docs`, then `build:courses` |
| `pnpm build:docs`      | `astro build` and the Pagefind index in `apps/docs` |
| `pnpm build:courses`   | `astro build` and the Pagefind index in `apps/courses` |
| `pnpm preview`         | preview of every app                             |
| `pnpm preview:docs`    | preview of the docs site                         |
| `pnpm preview:courses` | preview of the courses site on port 4322         |

## Check

| Script            | Runs                                                        |
| ----------------- | ----------------------------------------------------------- |
| `pnpm check`      | `biome check .`: lint and format check                      |
| `pnpm check:fix`  | `biome check --write .`                                     |
| `pnpm format`     | `biome format --write .`                                    |
| `pnpm lint`       | `biome lint .`                                              |
| `pnpm type-check` | `astro check` for docs and courses |
| `pnpm test`       | Vitest in `@knowledge-core/content-model`, `@knowledge-core/shared` and `@knowledge-core/ui` |
| `pnpm test:watch` | the same tests in watch mode                                |
| `pnpm test:e2e`   | Playwright tests in `e2e/` against the built sites; build both first |
| `pnpm linkcheck`  | builds the docs site and checks its internal links with `check-html-links` |

## Other

| Script        | Runs                                                      |
| ------------- | --------------------------------------------------------- |
| `pnpm clean`  | `clean` in every package, then removes `node_modules`     |

Husky runs lint-staged before each commit, which applies `biome check --write` to staged
`js`, `mjs`, `cjs`, `ts`, `tsx`, `json`, `astro` and `css` files.

Both sites also run `@casoon/astro-post-audit` at the end of `astro build`, which checks the built
pages for SEO and accessibility problems.
