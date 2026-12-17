import '@angular/compiler';
import { expect, it } from 'bun:test';
import { DefaultUrlSerializer } from '@angular/router';
import { catalogueLink } from './catalogue-link';

const serializer = new DefaultUrlSerializer();

it('returns to a filtered catalogue but not to another case study or unrelated page', () => {
  for (const path of [
    '/projects?company=NRI-NA',
    '/projects/professional?kind=all',
    '/projects/personal?kind=professional',
  ]) {
    const catalogue = serializer.parse(path);
    expect(catalogueLink(catalogue)).toBe(catalogue);
  }
  for (const path of ['/projects/professional/nri-na/doitbest', '/home', '/projects/personal/khanelinix']) {
    expect(catalogueLink(serializer.parse(path))).toBe('/projects');
  }
  expect(catalogueLink(undefined)).toBe('/projects');
});
