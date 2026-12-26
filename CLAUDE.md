# Knowledge Core - Project Guidelines

## Project Purpose

Monorepo template for documentation and course platforms. Built with Astro v7, MDX, Tailwind CSS v4, and TypeScript.

### Dependency Rules
- Apps import from `@knowledge-core/ui`, `@knowledge-core/styles`, `@knowledge-core/content-model`, and `@knowledge-core/shared` (all under `packages/`); `astro.config.mjs` uses `@knowledge-core/config`
- Structured data (JSON-LD) and SEO meta tags are managed via `@casoon/astro-structured-data` components — never hand-write separate JSON-LD files
- Site files (`robots.txt`, `sitemap.xml`, `llms.txt`, `humans.txt`) are generated via `@casoon/astro-site-files`
- Post-build quality checks run automatically via `@casoon/astro-post-audit`
- NO cross-imports between `apps/`
