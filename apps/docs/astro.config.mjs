import mdx from '@astrojs/mdx';
import postAudit from '@casoon/astro-post-audit';
import siteFiles from '@casoon/astro-site-files';
import speedMeasure from '@casoon/astro-speed-measure';
import structuredData from '@casoon/astro-structured-data';
import { shikiStyleToClass } from '@knowledge-core/styles/shiki.mjs';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://kc-docs.casoon.dev',
  trailingSlash: 'always',

  integrations: [
    mdx(),
    structuredData({
      useGraph: true,
      generateMeta: true,
      siteName: 'Knowledge Core Documentation',
      locale: 'en_US',
      warnOnMissingRecommended: false,
    }),
    siteFiles({
      // KI-Suche, Nutzerabrufe, Training und Archive erlaubt; gesperrt sind nur KI-Scraper
      // ohne veröffentlichte Crawler-Regeln.
      robots: {
        preset: 'openToAi',
        groups: { unknownAi: 'disallow' },
      },
      sitemap: {},
      llms: {
        title: 'Knowledge Core – Documentation',
        description:
          'Documentation platform for the Knowledge Core monorepo template. Built with Astro v7, MDX, and Tailwind CSS.',
        sections: [
          {
            title: 'Documentation',
            links: [
              { title: 'Overview', url: '/docs/getting-started/overview/' },
              { title: 'Installation', url: '/docs/getting-started/installation/' },
              { title: 'Project structure', url: '/docs/getting-started/structure/' },
              { title: 'Components', url: '/docs/components/overview/' },
              { title: 'AI chat integration', url: '/docs/guides/ai-chat/' },
            ],
          },
        ],
      },
      humans: {
        team: [{ name: 'CASOON', role: 'Maintainer', site: 'https://www.casoon.de' }],
        technology: ['Astro 7', 'MDX', 'Tailwind CSS 4', 'TypeScript'],
      },
    }),
    speedMeasure(),
    postAudit({
      preset: 'standard',
      mode: process.env.POST_AUDIT_FAST === '1' ? 'fast' : 'full',
      rules: {
        filters: { exclude: ['404.html'] },
        // Validates the @graph emitted by structured-data (useGraph: true).
        structured_data_graph: { enabled: true },
        severity: {
          // Scrollable code blocks (<pre tabindex="0">) must stay keyboard-focusable (WCAG 2.1.1).
          'keyboard/focusable-no-role': 'off',
          // Markdown tables are plain GFM; Astro 7's default processor has no rehype hook to name them.
          'tables/name-missing': 'off',
          // Component pages repeat headings (Usage, Props) by design; the TOC links share a name.
          'links/ambiguous-name': 'off',
        },
      },
    }),
  ],

  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
      transformers: [shikiStyleToClass],
    },
  },

  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },

  // Astro reads the CSP only under security; a top-level csp key is silently ignored.
  security: {
    checkOrigin: true,
    csp: {
      algorithm: 'SHA-256',
      scriptDirective: {
        // Pagefind runs its search index as WebAssembly.
        resources: ["'self'", "'wasm-unsafe-eval'"],
      },
    },
  },

  image: {
    service: { entrypoint: 'astro/assets/services/noop' },
  },

  vite: {
    plugins: [tailwindcss()],
    envDir: '../../',
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  build: {
    inlineStylesheets: 'auto',
  },
});
