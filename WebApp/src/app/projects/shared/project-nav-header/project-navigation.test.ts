import { describe, expect, it } from 'bun:test';
import type { CompanyId } from '../../../shared/data/companies';
import { getProjectNavigationItems } from './project-navigation';

describe('getProjectNavigationItems', () => {
  it('returns navigation items for a valid company with canonical routes', () => {
    const navigation = getProjectNavigationItems('corebts');
    expect(navigation.length).toBeGreaterThan(0);

    for (const item of navigation) {
      expect(typeof item.name).toBe('string');
      expect(item.route).toMatch(/^\/projects\/professional\/corebts\//);
      expect(typeof item.isActive).toBe('boolean');
    }
  });

  it('returns an empty array for an invalid company', () => {
    expect(getProjectNavigationItems('invalid-company' as CompanyId)).toEqual([]);
  });

  it('uses the company’s canonical project path even with a fragment', () => {
    const path = '/projects/professional/geeksquad/stat-tracker';
    const items = getProjectNavigationItems('bestbuy', path + '#overview');
    expect(items.find((item) => item.isActive)?.route).toBe(path);
  });
});
