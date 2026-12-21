import { type OrbitMerge, orbitMerges, orbitRepositories, repositoryFor } from '../data/orbit-data';

export interface ArchiveFilters {
  query: string;
  repo: string;
  highlights: boolean;
  year: number | undefined;
}

export const allMerges: ArchiveFilters = { query: '', repo: '', highlights: false, year: undefined };
export const highlightCount = orbitMerges.filter((row) => row.impact).length;
const pageSize = 8;
const years = new Set(orbitMerges.map((row) => row.date.slice(0, 4)));

export function parseArchiveFilters(params: Pick<URLSearchParams, 'get'>): ArchiveFilters {
  const slug = params.get('repo');
  const year = params.get('year') ?? '';
  return {
    query: params.get('q') ?? '',
    repo: orbitRepositories.find((repo) => repo.slug === slug)?.slug ?? '',
    highlights: params.get('highlights') === '1',
    year: years.has(year) ? Number(year) : undefined,
  };
}

export function archiveQuery(filters: ArchiveFilters, page = 1) {
  return {
    q: filters.query || null,
    repo: filters.repo || null,
    highlights: filters.highlights ? '1' : null,
    year: filters.year ?? null,
    page: page > 1 ? page : null,
  };
}

export function searchMerges({ query, repo, highlights }: Omit<ArchiveFilters, 'year'>): readonly OrbitMerge[] {
  const terms = query.toLowerCase().match(/\S+/g) ?? [];
  if (!terms.length && !repo && !highlights) return orbitMerges;
  return orbitMerges.filter((row) => {
    const { slug, name } = repositoryFor(row);
    if ((repo && slug !== repo) || (highlights && !row.impact)) return false;
    if (!terms.length) return true;
    const text = [slug, name, row.number, row.title, row.story?.title, row.story?.label].join(' ').toLowerCase();
    return terms.every((term) => (/^#\d+$/.test(term) ? term === `#${row.number}` : text.includes(term)));
  });
}

export function archivePage(matches: readonly OrbitMerge[], year: number | undefined, page: number) {
  const filtered = year === undefined ? matches : matches.filter((row) => Number(row.date.slice(0, 4)) === year);
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(pages, Math.max(1, Math.trunc(page) || 1));
  const offset = (current - 1) * pageSize;
  return {
    rows: filtered.slice(offset, offset + pageSize),
    total,
    page: current,
    pages,
    start: total ? offset + 1 : 0,
  };
}
