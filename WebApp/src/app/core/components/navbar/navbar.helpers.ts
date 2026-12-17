export const NAV_TABS = [
  { route: '/home', label: 'Home' },
  { route: '/projects', label: 'Projects' },
  { route: '/personal/resume', label: 'Résumé' },
  { route: '/now', label: 'Now' },
  { route: '/personal/about', label: 'About' },
  { route: '/personal/contact', label: 'Contact' },
] as const;

export function activeTab(url: string) {
  const path = url.split(/[?#]/)[0] || '/home';
  if (path === '/personal') return '/personal/about';
  if (path.startsWith('/experience/')) return '/personal/resume';
  return NAV_TABS.find(({ route }) => path === route || path.startsWith(`${route}/`))?.route;
}
