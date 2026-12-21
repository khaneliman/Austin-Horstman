import { describe, expect, it } from 'bun:test';
import { activeTab } from './navbar.helpers';

describe('activeTab', () => {
  it.each<[string, ReturnType<typeof activeTab>]>([
    ['', '/'],
    ['/', '/'],
    ['/home', '/'],
    ['/projects?tab=pro#section', '/projects'],
    ['/projects/professional/nri-na/farmlink-modernization', '/projects'],
    ['/projects/personal/khanelinix', '/projects'],
    ['/projects-archive', undefined],
    ['/personal/resume/education/foxvalley', '/personal/resume'],
    ['/experience/corebts', '/personal/resume'],
    ['/personal', '/personal/about'],
    ['/personal/contact', '/personal/contact'],
    ['/now', '/now'],
  ])('maps %s to the corresponding primary tab', (url, expected) => {
    expect(activeTab(url)).toBe(expected);
  });
});
