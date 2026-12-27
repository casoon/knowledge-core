import { defineAppConfig } from '@knowledge-core/config/astro.mjs';

export default defineAppConfig({
  site: 'https://kc-docs.casoon.dev',
  siteName: 'Knowledge Core Documentation',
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
          { title: 'Creating content', url: '/docs/guides/creating-content/' },
        ],
      },
    ],
  },
  auditSeverity: {
    // Component pages repeat headings (Usage, Props) by design; the TOC links share a name.
    'links/ambiguous-name': 'off',
  },
});
