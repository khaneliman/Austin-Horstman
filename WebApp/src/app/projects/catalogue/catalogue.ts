import { generatePersonalProjectsGrid } from '../../shared/data/personal-projects';
import { getResumeProjectCards, selectProjectCards } from '../../shared/data/projects';
export type CatalogueKind = 'all' | 'professional' | 'personal';
export interface CatalogueFilters {
  kind: CatalogueKind;
  company: string;
  technologies: readonly string[];
  match: 'all' | 'any';
}
const cards = getResumeProjectCards();
export const selectedProjects = selectProjectCards(cards, [
  'nri-na/mulesoft-migrator',
  'nri-na/underwriting-workbench',
  'nri-na/farmlink-modernization',
  'nri-na/accident-health',
]);
export const professionalCards = [...selectedProjects, ...cards.filter((card) => !selectedProjects.includes(card))];
export const personalCards = generatePersonalProjectsGrid();
export const companies = [...new Set(cards.map((card) => card.company))].sort();
type CatalogueCard = (typeof professionalCards)[number] | (typeof personalCards)[number];

export function cardTechnologies(card: CatalogueCard) {
  return 'projects' in card
    ? [...card.technologies, ...card.projects.flatMap((child) => child.technologies)]
    : card.technologies;
}

const technologyNames = new Map(
  [...professionalCards, ...personalCards].flatMap(cardTechnologies).map((name) => [name.toLowerCase(), name])
);
export const technologies = [...technologyNames.values()].sort((a, b) =>
  a.localeCompare(b, 'en', { sensitivity: 'base' })
);

export function parseCatalogueFilters(
  query: Pick<URLSearchParams, 'get' | 'getAll'>,
  defaultKind: CatalogueKind
): CatalogueFilters {
  const kind = query.get('kind');
  const company = query.get('company') ?? '';
  const selected = new Set<string>();
  for (const value of query.getAll('technology')) {
    const name = technologyNames.get(value.toLowerCase());
    if (name) selected.add(name);
  }
  return {
    kind: kind === 'all' || kind === 'professional' || kind === 'personal' ? kind : defaultKind,
    company: companies.find((name) => name === company) ?? '',
    technologies: [...selected],
    match: query.get('match') === 'any' ? 'any' : 'all',
  };
}
export function catalogueQuery(filters: CatalogueFilters, defaultKind: CatalogueKind) {
  return {
    kind: filters.kind === defaultKind ? null : filters.kind,
    company: filters.company || null,
    technology: filters.technologies.length ? [...filters.technologies] : null,
    match: filters.match === 'any' ? 'any' : null,
  };
}

function scopedCards({ kind, company }: CatalogueFilters) {
  return {
    professional: professionalCards.filter((card) => kind !== 'personal' && (!company || card.company === company)),
    personal: kind === 'professional' || company ? [] : personalCards,
  };
}

export function filterCatalogue(filters: CatalogueFilters) {
  const scoped = scopedCards(filters);
  if (!filters.technologies.length) return scoped;

  function matches(card: CatalogueCard) {
    const tags = cardTechnologies(card);
    return filters.match === 'any'
      ? filters.technologies.some((name) => tags.includes(name))
      : filters.technologies.every((name) => tags.includes(name));
  }

  return {
    professional: scoped.professional.filter(matches),
    personal: scoped.personal.filter(matches),
  };
}

export function technologyCounts(filters: CatalogueFilters): ReadonlyMap<string, number> {
  const { professional, personal } = scopedCards(filters);
  const counts = new Map(technologies.map((name) => [name, 0]));
  for (const card of [...professional, ...personal]) {
    for (const name of new Set(cardTechnologies(card))) {
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  return counts;
}
