import type { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { PERSONAL_PROFILE } from '../../shared/data/profile';
import { SITE_URL } from '../../shared/data/site';

export const SHARING_IMAGE = `${SITE_URL}/assets/images/austin2.jpg`;
export const TITLE_SUFFIX = ` | ${PERSONAL_PROFILE.name}`;
export const HOME_METADATA = {
  title: `${PERSONAL_PROFILE.name} | ${PERSONAL_PROFILE.title}`,
  robots: 'index, follow',
  description:
    'Explore Austin Horstman’s work as a solution architect, from modernizing .NET and Angular applications to contributing to Nix and Neovim.',
};

export function formatPageTitle(title: string | undefined): string {
  if (!title) return HOME_METADATA.title;
  if (title === HOME_METADATA.title || title.endsWith(TITLE_SUFFIX)) return title;
  return `${title}${TITLE_SUFFIX}`;
}

export function canonicalUrl(url: string): string {
  const path = (url.split(/[?#]/)[0] ?? '/')
    .split('/')
    .map((segment) => segment.split(';')[0])
    .join('/');
  return SITE_URL + (path === '/home' || path === '/' ? '/' : path);
}

export function resolveRouteMetadata(snapshot: Pick<RouterStateSnapshot, 'root' | 'url'>) {
  let route: ActivatedRouteSnapshot | undefined = snapshot.root;
  let title: string | undefined;
  let description = HOME_METADATA.description;
  let robots = HOME_METADATA.robots;
  while (route) {
    if (typeof route.title === 'string') title = route.title;
    if (typeof route.data['description'] === 'string') description = route.data['description'];
    if (typeof route.data['robots'] === 'string') robots = route.data['robots'];
    route = route.children.find((child) => child.outlet === 'primary');
  }
  return { title: formatPageTitle(title), description, robots, canonical: canonicalUrl(snapshot.url) };
}
