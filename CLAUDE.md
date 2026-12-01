# Knowledge Core - Project Guidelines

## Project Purpose

Monorepo template for documentation and course platforms. Built with Astro v7, MDX, Tailwind CSS v4, and TypeScript.

### Dependency Rules
- Apps import from `@knowledge-core/ui`, `@knowledge-core/styles`, `@knowledge-core/content-model`
- Apps can also import from `@knowledge-core/shared` (layouts, SEO, utils)
- NO cross-imports between apps/
