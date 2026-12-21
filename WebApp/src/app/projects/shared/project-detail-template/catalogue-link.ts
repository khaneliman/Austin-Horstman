import { UrlTree } from '@angular/router';

export function catalogueLink(previous: UrlTree | undefined) {
  return previous && /^\/projects(?:\/(?:professional|personal))?(?:[?#]|$)/.test(previous.toString())
    ? previous
    : '/projects';
}
