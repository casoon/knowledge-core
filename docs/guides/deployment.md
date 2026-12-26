---
title: Deployment
description: Both sites build to static files. Build commands and output directories per host.
order: 4
---

| Site    | Build command        | Output directory     |
| ------- | -------------------- | -------------------- |
| Docs    | `pnpm build:docs`    | `apps/docs/dist`     |
| Courses | `pnpm build:courses` | `apps/courses/dist`  |

Use these commands instead of `astro build`: they also create the search index.

Before the first deployment, set `site` in both `astro.config.mjs` files to your addresses. Canonical
URLs, the sitemap and social images are built from it.

Set `PUBLIC_CHAT_ENDPOINT` in the build environment if the [AI assistant](../ai-chat/) is in use.

## Cloudflare Pages

Use the build commands above, or deploy a local build:

```sh
wrangler pages deploy apps/docs/dist --project-name=knowledge-core-docs
wrangler pages deploy apps/courses/dist --project-name=knowledge-core
```

## Vercel

Create one project per site from the same repository. Set the build command and output directory
from the table and keep the repository root as root directory.

## Netlify

```toml
# netlify.toml
[build]
  command = "pnpm build:docs"
  publish = "apps/docs/dist"
```

For the courses, create a second Netlify site and set its build command and publish directory in the
Netlify interface instead.

## Chat worker

The worker deploys separately to Cloudflare Workers:

```sh
pnpm --filter chat-worker run deploy
```

The [AI assistant](../ai-chat/) guide covers the index and the settings it needs first.
