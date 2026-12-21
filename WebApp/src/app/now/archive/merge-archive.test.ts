import { expect, it } from 'bun:test';
import { orbitMerges } from '../data/orbit-data';
import { allMerges, archivePage, archiveQuery, parseArchiveFilters, searchMerges } from './merge-archive';

it('preserves readable archive filters in links and removes stale keys when clearing', () => {
  const params = new URLSearchParams('q=%234890&repo=Alexays%2FWaybar&year=2026&highlights=1');
  const filters = parseArchiveFilters(params);
  expect(searchMerges(filters).map((row) => row.number)).toEqual([4890]);
  expect(archiveQuery(filters)).toEqual({
    q: '#4890',
    repo: 'Alexays/Waybar',
    year: 2026,
    highlights: '1',
    page: null,
  });
  expect(parseArchiveFilters(new URLSearchParams('repo=unknown&year=20&highlights=no'))).toEqual(allMerges);
  expect(archiveQuery(allMerges)).toEqual({ q: null, repo: null, year: null, highlights: null, page: null });
});

it('keeps every exact PR number match across repositories until scoped by full slug', () => {
  const filters = { ...allMerges, query: '#1' };
  const matches = searchMerges(filters);
  expect(matches.length).toBeGreaterThan(1);
  expect(matches).toEqual(orbitMerges.filter((row) => row.number === 1));
  expect(searchMerges({ ...filters, repo: 'dotfiles' })).toEqual([]);
  expect(searchMerges({ ...filters, repo: 'khaneliman/dotfiles' }).map((row) => row.href)).toEqual([
    'https://github.com/khaneliman/dotfiles/pull/1',
  ]);
});

it('combines repository, PR and editorial terms regardless of whitespace or case', () => {
  for (const query of [
    '  Nix-community/Nixvim   #2602 ',
    'mkNeovimPlugin: lz-n',
    'Neovim on demand',
    'Lazy loading in Nixvim 2602',
  ]) {
    expect(searchMerges({ ...allMerges, query, highlights: true }).map((row) => row.href)).toEqual([
      'https://github.com/nix-community/nixvim/pull/2602',
    ]);
  }
  expect(searchMerges({ ...allMerges, highlights: true })).toEqual(orbitMerges.filter((row) => row.impact));
});

it('keeps all years searchable and filters by year before paging newest first', () => {
  const filters = { ...allMerges, year: 2025 };
  const matches = searchMerges(filters);
  expect(matches).toEqual(orbitMerges);
  const year = matches.filter((row) => row.date.startsWith('2025')).slice(0, 10);
  const rows = [...matches.slice(0, 1), ...year];
  expect(archivePage(rows, 2025, 0)).toEqual({ rows: year.slice(0, 8), total: 10, page: 1, pages: 2, start: 1 });
  expect(archivePage(rows, 2025, 99)).toEqual({ rows: year.slice(8), total: 10, page: 2, pages: 2, start: 9 });
  expect(archivePage([], undefined, 2)).toEqual({ rows: [], total: 0, page: 1, pages: 1, start: 0 });
});
