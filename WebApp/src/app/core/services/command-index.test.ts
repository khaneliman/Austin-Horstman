import { describe, expect, it } from 'bun:test';
import { buildCommandIndex, type CommandEntry, rankCommandEntries } from './command-index';

describe('command-index', () => {
  it('routes every personal project entry in-app rather than to external URLs', () => {
    const entries = buildCommandIndex();
    const personal = entries.filter((entry) => entry.kind === 'personal');
    expect(personal.length).toBeGreaterThanOrEqual(10);
    for (const entry of personal) {
      expect(entry.target).toBe('route');
    }

    const byLabel = new Map(personal.map((entry) => [entry.label, entry]));
    expect(byLabel.get('Khanelinix')).toMatchObject({ target: 'route', route: '/projects/personal/khanelinix' });
    expect(byLabel.get('Khanelivim')).toMatchObject({ target: 'route', route: '/projects/personal/khanelivim' });
    expect(byLabel.get('Home Manager')).toMatchObject({ target: 'route', route: '/projects/personal/home-manager' });
    expect(byLabel.get('Nixvim')).toMatchObject({ target: 'route', route: '/projects/personal/nixvim' });
    expect(byLabel.get('Nixpkgs')).toMatchObject({ target: 'route', route: '/projects/personal/nixpkgs' });
    expect(byLabel.get('Waybar')).toMatchObject({ target: 'route', route: '/projects/personal/waybar' });
  });

  it('has unique entry ids', () => {
    const entries = buildCommandIndex();
    const ids = new Set(entries.map((entry) => entry.id));
    expect(ids.size).toBe(entries.length);
  });
});

describe('rankCommandEntries', () => {
  const sample: CommandEntry[] = [
    {
      id: 'hint-match',
      kind: 'page',
      label: 'Archive',
      hint: 'Search Waybar pull requests',
      target: 'route',
      route: '/now#archive',
    },
    {
      id: 'keyword-match',
      kind: 'personal',
      label: 'Upstream Contributions',
      hint: 'Open Source',
      keywords: 'C++ Waybar GTK',
      target: 'route',
      route: '/projects/personal',
    },
    {
      id: 'label-match',
      kind: 'personal',
      label: 'Waybar',
      hint: 'Upstream Open Source Contributions case study',
      target: 'route',
      route: '/projects/personal/waybar',
    },
  ];

  it('returns the first 8 entries unhighlighted when query is empty', () => {
    const results = rankCommandEntries(buildCommandIndex(), '   ');
    expect(results).toHaveLength(8);
    expect(results.every((item) => item.labelSegments.every((seg) => !seg.matched))).toBe(true);
  });

  it('prioritizes label matches ahead of keyword matches and hint matches', () => {
    const results = rankCommandEntries(sample, 'waybar');
    expect(results.map((item) => item.entry.id)).toEqual(['label-match', 'keyword-match', 'hint-match']);
    expect(results[0]?.labelSegments).toEqual([{ text: 'Waybar', matched: true }]);
    expect(results[1]?.labelSegments).toEqual([{ text: 'Upstream Contributions', matched: false }]);
  });

  it('returns an empty list when nothing matches and caps results at 12', () => {
    expect(rankCommandEntries(sample, 'zzzz-no-match')).toEqual([]);
    expect(rankCommandEntries(buildCommandIndex(), 'e').length).toBeLessThanOrEqual(12);
  });
});
