# Changelog

All notable changes to Knowledge Core are listed here. Knowledge Core follows
[Semantic Versioning](https://semver.org/): while it is 0.x, a minor version may change the template's structure.

## [Unreleased]

### Added

- **Search:** the build of both apps creates the Pagefind index, so the search dialog returns results.
- **Navigation:** the docs page list is available on small screens as a collapsible "Browse pages" section.
- **Courses:** lessons can be marked as complete, and `modules` in the course file sets the teaching order of the modules.
- **Contributors:** Playwright tests in `e2e/` run against the built apps (`pnpm test:e2e`), locally and in CI.

### Changed

- **Apps:** the demo configuration uses the deployed addresses `kc-docs.casoon.dev` and `kc-courses.casoon.dev` for canonical URLs, sitemap and social images.
- **Apps:** both `astro.config.mjs` files contain only what differs per site; the shared part is in `packages/config/astro.mjs`.
- **Docs:** `docs/` is the only documentation of the template; the README is a short overview and `SETUP.md` is merged into [Make it your own](https://casoon.github.io/knowledge-core/docs/guides/customizing/).
- **Courses:** a lesson lists its goals under "What you will learn" instead of "Course Content" with check marks.
- **Pages:** the project site uses the current shared theme (0.30.4).
- **Pages:** the footer links the matching CASOON service page.
- **Dependencies:** `@casoon/astro-structured-data` 2.14.1 and `@casoon/astro-post-audit` 0.14.2; post-audit now validates the structured-data `@graph`.

### Removed

- **UI:** constants, storage and progress helpers, texts and `--z-*` tokens that nothing used are gone from `packages/ui`, `packages/shared` and `packages/styles`, as are the variables in `.env.example` that no code read.
- **Languages:** the language switch and the `/de/` redirects are gone from both apps, because there are no German pages behind them. `LanguageSelect` and the `langs` prop of `NavBar` remain for projects with real translations.

### Fixed

- **Search:** the search field in the docs sidebar opens the search dialog; it had no function before. The dialog covers the whole page and closes by a click outside.
- **Navigation:** the menu button stays on screen on narrow phones.
- **Courses:** the sample course starts with the welcome lesson instead of the alphabetically first module.
- **Courses:** course page, start page and lesson navigation show the stored progress; the navigation no longer ticks off lessons nobody completed.
- **Courses:** pages of courses with `published: false` are no longer built, and durations read "1 h 18 min" instead of a rounded hour.
- **Quiz:** a missing or invalid `correctAnswer` fails the build, "Try Again" clears the answers, and the quiz switch is labelled in English.
- **Chat:** the worker uses `@cf/zai-org/glm-4.7-flash`, since Cloudflare retired the Llama 3 model; redeploy the worker to get answers again.
- **Chat:** answers no longer contain fragments of the data stream, conversations continue after the sixth question, code blocks are displayed correctly and Escape closes the window.
- **Chat:** `pnpm ingest` updates changed texts, skips drafts and unpublished courses, and deletes entries whose text no longer exists.
- **Docs:** the documentation overview no longer lists drafts.
- **Docs:** sidebar groups follow `collapsed`, and nested groups are displayed instead of silently dropped.
- **Docs:** the instructions match the code again, among them the command for renaming the package scope, the required Node.js version, color formats and the start command on the home page.
- **Languages:** `switchLocalePath` no longer mistakes paths such as `/developers/` for a language prefix.
- **Structured data:** course pages no longer emit the `Course` and the `WebPage` entity under the same `@id`.
- **Accessibility:** tab panels carry `role="tabpanel"`, the language menu is a plain link list instead of a listbox, sidebar landmarks are named, and lesson pagination links name their target, the lesson navigation is a named landmark, and the home logo link carries `aria-current`.
- **Design tokens:** status colors (success, warning, error, info) are darkened in light mode to reach 4.5:1 contrast on their tinted backgrounds.
- **Post-audit:** `tables/name-missing` and `links/ambiguous-name` are switched off with a reason in the app configs.

## [0.4.0] - 2026-12-10

### Breaking

- **Packages:** `shared/` moved to `packages/shared`; the package name `@knowledge-core/shared` is unchanged, but forks that reference the old path must update their workspace configuration.

### Added

- **SEO:** both apps emit structured data through `@casoon/astro-structured-data` and generate `sitemap.xml` through `@casoon/astro-site-files`.
- **Pages:** a `404.html` for the docs and the courses app.
- **Project site:** a German start page at `/de/` with a language switch.

### Changed

- **UI:** reworked design tokens, layout, navigation, footer and the start pages of both apps.
- **Accessibility:** language select, tabs, quiz answers and progress bars have accessible names and roles; code comments reach a contrast of at least 4.5:1; lesson navigation respects `prefers-reduced-motion`.
- **Dependencies:** Astro 7.4, `@astrojs/mdx` 8.1, Tailwind CSS 4.3, Biome 2.6, Vitest 5 and the `@casoon/astro-*` packages updated.
- **Contributors:** removed the bundled `.claude/skills` and `knowledge-core-reference.txt`; `CLAUDE.md` describes the current dependency rules.
