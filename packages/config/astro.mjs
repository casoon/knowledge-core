import mdx from '@astrojs/mdx';
import postAudit from '@casoon/astro-post-audit';
import siteFiles from '@casoon/astro-site-files';
import speedMeasure from '@casoon/astro-speed-measure';
import structuredData from '@casoon/astro-structured-data';
import { shikiStyleToClass } from '@knowledge-core/styles/shiki.mjs';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

/**
 * Astro configuration shared by the docs and the courses app.
 *
 * @param {object} options
 * @param {string} options.site Public address of the app
 * @param {string} options.siteName Name used in structured data and meta tags
 * @param {{ title: string, description: string, sections: object[] }} options.llms Content of llms.txt
 * @param {Record<string, 'off'>} [options.auditSeverity] Audit rules to switch off for this app only
 */
export function defineAppConfig({ site, siteName, llms, auditSeverity = {} }) {
  return defineConfig({
    site,
    trailingSlash: 'always',

    integrations: [
      mdx(),
      structuredData({
        useGraph: true,
        generateMeta: true,
        siteName,
        locale: 'en_US',
        warnOnMissingRecommended: false,
      }),
      siteFiles({
        // AI search, user requests, training and archives are allowed; only AI scrapers
        // without published crawler rules are blocked.
        robots: {
          preset: 'openToAi',
          groups: { unknownAi: 'disallow' },
        },
        sitemap: {},
        llms,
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
            ...auditSeverity,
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
}
