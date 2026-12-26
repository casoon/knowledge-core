# Knowledge Core

[![CI](https://github.com/casoon/knowledge-core/actions/workflows/ci.yml/badge.svg)](https://github.com/casoon/knowledge-core/actions/workflows/ci.yml)
[![GitHub Template](https://img.shields.io/badge/GitHub-Template-blue?logo=github)](https://github.com/casoon/knowledge-core/generate)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![pnpm](https://img.shields.io/badge/maintained%20with-pnpm-cc00ff.svg)](https://pnpm.io/)

> Monorepo template for a documentation site and a course platform

Knowledge Core is a repository you start a project from. It contains two static Astro sites, one for documentation and one for courses with quizzes and progress. Both are written in MDX and share their components, styles and content schemas. An optional AI assistant answers questions from your own content.

**Demos:** [kc-docs.casoon.dev](https://kc-docs.casoon.dev) · [kc-courses.casoon.dev](https://kc-courses.casoon.dev)
**Documentation:** [casoon.github.io/knowledge-core/docs](https://casoon.github.io/knowledge-core/docs/)

## What you get

- **Docs site:** MDX pages with a configurable sidebar, an outline per page, previous/next links, badges and drafts
- **Course platform:** courses, modules and lessons with quizzes, exercises and hints; progress stays in the learner's browser
- **Search:** Pagefind index, created with every build
- **Checked content:** Zod schemas for every page, course and lesson; a mistake in the frontmatter stops the build
- **SEO and quality:** structured data, sitemap, `robots.txt`, `llms.txt` and an offline audit of links, metadata and accessibility after every build
- **AI assistant (optional):** Cloudflare Worker with Vectorize and Workers AI; the chat window only appears once you configure an endpoint

## Quick start

You need Node.js 22.12 or newer and pnpm 9 or newer. Click [Use this template](https://github.com/casoon/knowledge-core/generate) and clone your new repository, or clone this one:

```bash
git clone https://github.com/casoon/knowledge-core.git
cd knowledge-core
pnpm install
pnpm dev:docs      # http://localhost:4321
pnpm dev:courses   # http://localhost:4322
```

Then follow [Make it your own](https://casoon.github.io/knowledge-core/docs/guides/customizing/) to change the package scope, branding, colours and sample content.

## Structure

```text
apps/
  docs/            documentation site
  courses/         course platform
  chat-worker/     Cloudflare Worker behind the AI assistant
packages/
  ui/              shared Astro components
  styles/          Tailwind CSS setup and design tokens
  content-model/   Zod schemas for content
  shared/          UI texts and language helpers
  config/          shared Astro, TypeScript and Biome configuration
docs/              documentation of the template
site/              project page that publishes docs/
```

## Tech stack

| Technology | Version | Purpose |
|---|---|---|
| [Astro](https://astro.build) | 7.5 | Static sites, content collections, MDX |
| [Tailwind CSS](https://tailwindcss.com) | 4.3 | Styling with design tokens in CSS |
| [Zod](https://zod.dev) | 4.x | Content schemas |
| [TypeScript](https://www.typescriptlang.org) | 6.0 | Strict mode throughout |
| [Biome](https://biomejs.dev) | 2.6 | Linting and formatting |

## Documentation

| Topic | Page |
|---|---|
| Install and start | [Installation](https://casoon.github.io/knowledge-core/docs/getting-started/installation/) |
| Write pages, courses and lessons | [Writing docs and lessons](https://casoon.github.io/knowledge-core/docs/guides/creating-content/) |
| Set up the AI assistant | [AI assistant](https://casoon.github.io/knowledge-core/docs/guides/ai-chat/) |
| Change scope, branding and colours | [Make it your own](https://casoon.github.io/knowledge-core/docs/guides/customizing/) |
| Publish both sites | [Deployment](https://casoon.github.io/knowledge-core/docs/guides/deployment/) |
| Look something up | [Scripts](https://casoon.github.io/knowledge-core/docs/reference/scripts/), [components](https://casoon.github.io/knowledge-core/docs/reference/components/), [content schemas](https://casoon.github.io/knowledge-core/docs/reference/content-schemas/) |

The sources are in [`docs/`](docs/). Changes per version are in the [changelog](CHANGELOG.md).

## Contributing

Bug reports and pull requests are welcome, see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)

Built and maintained by [Jörn Seidel](https://www.casoon.de/joern-seidel/) ([CASOON](https://www.casoon.de/)). Background and design decisions are described in an article (in German): [Vom Template zur Lernplattform: Knowledge Core in der Praxis](https://insights.casoon.de/artikel/learn-casoon-lernplattform-knowledge-core/).
