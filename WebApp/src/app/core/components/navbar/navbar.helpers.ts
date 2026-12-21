export const NAV_TABS = [
  { route: '/', label: 'Home' },
  { route: '/projects', label: 'Projects' },
  { route: '/personal/resume', label: 'Résumé' },
  { route: '/now', label: 'Now' },
  { route: '/personal/about', label: 'About' },
  { route: '/personal/contact', label: 'Contact' },
] as const;

export function activeTab(url: string) {
  const path = url.split(/[?#]/)[0] ?? '';
  if (path === '' || path === '/' || path === '/home') return '/';
  if (path === '/personal') return '/personal/about';
  if (path.startsWith('/experience/')) return '/personal/resume';
  return NAV_TABS.find(({ route }) => route !== '/' && (path === route || path.startsWith(`${route}/`)))?.route;
}
