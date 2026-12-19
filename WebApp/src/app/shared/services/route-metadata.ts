import type { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { PERSONAL_PROFILE } from '../data/profile';
import { SITE_URL } from '../data/site';

export const SHARING_IMAGE = `${SITE_URL}/assets/images/austin2.jpg`;
export const HOME_METADATA = {
  title: `${PERSONAL_PROFILE.name} | ${PERSONAL_PROFILE.title}`,
  description:
    'Explore Austin Horstman’s work as a solution architect, from modernizing .NET and Angular applications to contributing to Nix and Neovim.',
};

export function canonicalUrl(url: string): string {
  const path = (url.split(/[?#]/)[0] ?? '/')
    .split('/')
    .map((segment) => segment.split(';')[0])
    .join('/');
  return SITE_URL + (path === '/home' || path === '/' ? '/' : path);
}

export function resolveRouteMetadata(snapshot: Pick<RouterStateSnapshot, 'root' | 'url'>) {
  let route: ActivatedRouteSnapshot | undefined = snapshot.root;
  let title = HOME_METADATA.title;
  let description = HOME_METADATA.description;
  while (route) {
    if (typeof route.title === 'string') title = route.title;
    if (typeof route.data['description'] === 'string') description = route.data['description'];
    route = route.children.find((child) => child.outlet === 'primary');
  }
  return { title, description, canonical: canonicalUrl(snapshot.url) };
}
