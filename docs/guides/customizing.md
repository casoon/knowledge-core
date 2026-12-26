---
title: Make it your own
description: Rename the package scope, replace branding and sample content, and adjust the design tokens.
order: 3
---

## Package scope

The workspace packages are named `@knowledge-core/*`. To use your own scope, change the `name` in
`packages/ui`, `packages/styles`, `packages/content-model`, `packages/config` and `packages/shared`
and every import. This changes all tracked files at once (on Windows, run it in Git Bash):

```sh
git grep -lz '@knowledge-core/' | xargs -0 perl -pi -e 's#\@knowledge-core/#\@my-project/#g'
pnpm install
```

`pnpm install` renames the workspace links too.

## Branding

- **Navigation:** `NavBar` takes `logo`, `logoSrc` and `logoHref`. It is used in the landing and
  index pages and in the layouts of both apps.
- **Footer:** `packages/ui/src/components/layout/Footer.astro` has a `projectName` prop that
  defaults to `Knowledge Core`.
- **Landing pages:** `apps/docs/src/pages/index.astro` and `apps/courses/src/pages/index.astro`.
- **Repository data:** `name`, `description`, `repository` and `author` in the root
  `package.json`, and the README.

## Design tokens

Light-mode colours, shadows and typography are defined once in the `@theme` block of
`packages/styles/src/global.css`. Dark-mode overrides (`.dark`), spacing and transition tokens live
in `packages/styles/src/tokens.css`:

```css
/* packages/styles/src/global.css */
@theme {
  --color-primary: hsl(245 82% 58%);
  --color-primary-hover: hsl(245 82% 50%);
  /* … */
}
```

Dark mode is class-based (`.dark`) with native `color-scheme` support.

To add a token, define it in `@theme`; Tailwind CSS then offers the matching classes, for example
`--color-brand` gives `bg-brand` and `text-brand`.

## Your own components

Put a component in `packages/ui/src/components/` and export it from `packages/ui/src/index.ts`:

```ts
export { default as MyComponent } from './components/content/MyComponent.astro';
```

It is then available in both apps and in every MDX file through `@knowledge-core/ui`.

## SEO, structured data & site files

`apps/docs/astro.config.mjs` and `apps/courses/astro.config.mjs` hold what differs per site: address,
name and the content of `llms.txt`. Everything else is shared in `packages/config/astro.mjs`:

- **`@casoon/astro-structured-data`** (`useGraph: true`, `generateMeta: true`) for JSON-LD and
  canonical/Open Graph/Twitter meta tags. Update `site` and `siteName` to your own domain.
- **`@casoon/astro-site-files`** for `robots.txt`, `sitemap.xml`, `llms.txt` and `humans.txt`.
- **`@casoon/astro-post-audit`** (`preset: 'standard'`) for offline link, SEO and WCAG checks after
  every build.

## Sample content

Replace or delete:

- `apps/docs/src/content/docs/`: the sample pages in `getting-started`, `guides` and
  `components`.
- `apps/courses/src/content/courses/getting-started.json` and the lessons in
  `apps/courses/src/content/lessons/`.

If you add a docs category, extend `docsCategorySchema` in `packages/content-model/src/docs.ts`.
