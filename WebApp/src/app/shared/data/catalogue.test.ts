import { describe, expect, it } from 'bun:test';
import {
  catalogueQuery,
  companies,
  filterCatalogue,
  parseCatalogueFilters,
  personalCards,
  professionalCards,
  technologyCounts,
} from './catalogue';

const defaults = parseCatalogueFilters(new URLSearchParams(), 'all');

describe('catalogue', () => {
  it('keeps stable company identities and the supplied sequence', () => {
    expect(new Set(professionalCards.map((card) => card.id)).size).toBe(professionalCards.length);
    expect(professionalCards.slice(0, 4).map((card) => card.id)).toEqual([
      'nri-na/mulesoft-migrator',
      'nri-na/underwriting-workbench',
      'nri-na/farmlink-modernization',
      'nri-na/accident-health',
    ]);
    expect(professionalCards.filter((card) => card.title === 'Do It Best').length).toBeGreaterThan(1);
    expect(professionalCards[3]?.technologies).toEqual([]);
  });
  it('uses entry defaults and validates query values', () => {
    const invalid = new URLSearchParams('kind=bad&company=bad&technology=bad&match=bad');
    for (const kind of ['all', 'professional', 'personal'] as const)
      expect(parseCatalogueFilters(invalid, kind)).toEqual({ kind, company: '', technologies: [], match: 'all' });
    expect(catalogueQuery(defaults, 'all')).toEqual({ kind: null, company: null, technology: null, match: null });
  });
  it('accepts legacy links and keeps only distinct known technology names', () => {
    const legacy = new URLSearchParams('technology=Github+Actions');
    expect(parseCatalogueFilters(legacy, 'all').technologies).toEqual(['GitHub Actions']);
    const query = new URLSearchParams('technology=Angular&technology=bad&technology=angular&technology=C%23');
    expect(parseCatalogueFilters(query, 'all').technologies).toEqual(['Angular', 'C#']);
  });
  it('round trips every kind including explicit all on category entries', () => {
    for (const defaultKind of ['all', 'professional', 'personal'] as const)
      for (const kind of ['all', 'professional', 'personal'] as const) {
        const filters = { kind, company: 'Core BTS', technologies: ['Angular', '.NET'], match: 'any' } as const;
        const query = new URLSearchParams();
        for (const [key, value] of Object.entries(catalogueQuery(filters, defaultKind))) {
          if (Array.isArray(value)) for (const technology of value) query.append(key, technology);
          else if (value !== null) query.set(key, value);
        }
        expect(parseCatalogueFilters(query, defaultKind)).toEqual(filters);
      }
  });
  it('keeps any mode before the first selection and after a single selection', () => {
    for (const technologies of [[], ['Angular']]) {
      const filters = { ...defaults, technologies, match: 'any' } as const;
      expect(catalogueQuery(filters, 'all').match).toBe('any');
      expect(filterCatalogue(filters)).toEqual(filterCatalogue({ ...defaults, technologies }));
    }
  });
  it('narrows by all technologies by default and broadens by any within the company', () => {
    const filters = { ...defaults, company: 'Core BTS', technologies: ['Angular', 'Azure'] };
    expect(filterCatalogue(filters).professional.map((card) => card.id)).toEqual(['corebts/kroger']);
    expect(filterCatalogue({ ...filters, match: 'any' }).professional.map((card) => card.id)).toEqual([
      'corebts/doitbest',
      'corebts/kroger',
    ]);
  });
  it.each([
    ['Objective-C', 'iOS', 'skyline/jj-keller'],
    ['Angular', 'GraphQL', 'skyline/renaissance-learning'],
    ['C#', 'WPF', 'geeksquad/stat-tracker'],
    ['C#', 'EF Core', 'skyline/network-health'],
    ['C#', 'AngularJS', 'skyline/express-scripts'],
    ['SSIS', 'SSRS', 'skyline/express-scripts'],
    ['React', 'Redux', 'skyline/cleartrend'],
    ['React', 'Microsoft Graph', 'nri-na/ai-resource-staffing'],
  ])('finds the documented work using %s and %s', (first, second, id) => {
    const matches = filterCatalogue({ ...defaults, technologies: [first, second] });
    expect(matches.professional.map((card) => card.id)).toContain(id);
  });
  it('keeps the West IT Portal on existing ASP.NET filter links', () => {
    const query = new URLSearchParams('company=West+Corporation&technology=ASP.NET');
    const matches = filterCatalogue(parseCatalogueFilters(query, 'all'));
    expect(matches.professional.map((card) => card.id)).toEqual(['west/it-portal']);
  });
  it('counts each card once per technology within the type and company regardless of checked options', () => {
    const personal = technologyCounts({ ...defaults, kind: 'personal', technologies: ['Nix'] });
    expect(personal.get('REST API')).toBe(1);
    expect(personal.get('TypeScript')).toBe(1);
    expect(personal.get('GitHub Actions')).toBe(2);
    expect(personal.has('Github Actions')).toBe(false);
    const company = technologyCounts({ ...defaults, company: 'Core BTS', technologies: ['C#'], match: 'any' });
    expect(company.get('Azure')).toBe(2);
    expect(company.get('Angular')).toBe(1);
    expect(company.get('REST API')).toBe(0);
  });
  it('intersects company and technology without dropping title contexts', () => {
    const migration = filterCatalogue({ ...defaults, company: 'NRI-NA', technologies: ['.NET APIs'] });
    expect(migration.professional.map((card) => card.id)).toEqual(['nri-na/mulesoft-migrator']);
    expect(migration.personal).toEqual([]);
    expect(
      filterCatalogue({ ...defaults, kind: 'professional' })
        .professional.filter((card) => card.title === 'Do It Best')
        .map((card) => card.id)
    ).toEqual(['nri-na/doitbest', 'corebts/doitbest']);
  });
  it('includes personal child technologies and preserves destinations and facts', () => {
    const result = filterCatalogue({ ...defaults, kind: 'personal', technologies: ['REST API', 'Bun', 'Nginx'] });
    expect(result.personal.map((card) => card.id)).toContain('portfolio-website');
    expect(filterCatalogue(defaults).personal).toEqual(personalCards);
    expect(personalCards.every((card) => card.githubUrl?.startsWith('https://github.com/'))).toBe(true);
  });
  it('supports empty results and category isolation', () => {
    expect(filterCatalogue({ ...defaults, kind: 'personal', company: companies[0] ?? '' })).toEqual({
      professional: [],
      personal: [],
    });
    expect(filterCatalogue({ ...defaults, kind: 'professional' }).personal).toEqual([]);
  });
});
