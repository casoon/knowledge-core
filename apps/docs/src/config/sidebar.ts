import { defineSidebar } from '@knowledge-core/content-model/sidebar';

// Groups without pages are not shown.
export const sidebar = defineSidebar([
  {
    label: 'Getting Started',
    autogenerate: { directory: 'getting-started' },
  },
  {
    label: 'Guides',
    collapsed: true,
    autogenerate: { directory: 'guides' },
  },
  {
    label: 'API Reference',
    collapsed: true,
    autogenerate: { directory: 'api' },
  },
  {
    label: 'Cookbook',
    collapsed: true,
    autogenerate: { directory: 'cookbook' },
  },
  {
    label: 'Components',
    collapsed: true,
    autogenerate: { directory: 'components' },
  },
]);
