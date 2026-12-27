/** Links in the top navigation; `pathname` marks the current area. */
export function getNavLinks(pathname: string) {
  return [
    { text: 'Docs', href: '/docs/', active: pathname.startsWith('/docs/') },
    {
      text: 'Components',
      href: '/docs/components/overview/',
      active: pathname.startsWith('/docs/components/'),
    },
  ];
}
