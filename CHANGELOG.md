# Changelog

All notable changes to Knowledge Core are listed here. Knowledge Core follows
[Semantic Versioning](https://semver.org/): while it is 0.x, a minor version may change the template's structure.

## [Unreleased]

### Changed

- **Pages:** the project site uses the current shared theme (0.30.2).
- **Pages:** the footer links the matching CASOON service page.
- **Dependencies:** `@casoon/astro-structured-data` 2.14.1 and `@casoon/astro-post-audit` 0.14.2; post-audit now validates the structured-data `@graph`.

### Fixed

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
