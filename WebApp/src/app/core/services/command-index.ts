import { COMPANIES } from '../../shared/data/companies';
import { generatePersonalProjectsGrid } from '../../shared/data/personal-projects';
import { fuzzyMatch, highlightMatch } from '../../shared/utils/fuzzy-match';
import { ThemeName } from './theme-palette';

export type CommandKind = 'page' | 'company' | 'project' | 'personal' | 'action';

// Side-effecting commands handled by the palette component, which owns the
// router, theme service, and clipboard. Navigational entries use route/external.
export type CommandAction =
  | { kind: 'toggle-theme' }
  | { kind: 'copy-link' }
  | { kind: 'set-palette'; palette: ThemeName };

export type CommandTarget =
  | { target: 'route'; route: string }
  | { target: 'external'; url: string }
  | { target: 'action'; action: CommandAction };

export type CommandEntry = {
  id: string;
  kind: CommandKind;
  label: string;
  hint: string;
  keywords?: string;
} & CommandTarget;

export interface RankedCommandEntry {
  entry: CommandEntry;
  labelSegments: { text: string; matched: boolean }[];
}

export function buildCommandIndex(): CommandEntry[] {
  const entries: CommandEntry[] = [
    { id: 'page:home', kind: 'page', label: 'Home', hint: 'Landing page', target: 'route', route: '/' },
    {
      id: 'page:about',
      kind: 'page',
      label: 'About',
      hint: 'Personal background',
      target: 'route',
      route: '/personal/about',
    },
    {
      id: 'page:contact',
      kind: 'page',
      label: 'Contact',
      hint: 'Get in touch',
      target: 'route',
      route: '/personal/contact',
    },
    {
      id: 'page:resume',
      kind: 'page',
      label: 'Resume',
      hint: 'Career timeline + skills',
      target: 'route',
      route: '/personal/resume',
    },
    {
      id: 'page:projects',
      kind: 'page',
      label: 'All Projects',
      hint: 'Projects overview',
      target: 'route',
      route: '/projects',
    },
    {
      id: 'page:professional',
      kind: 'page',
      label: 'Professional Projects',
      hint: 'Client work by company',
      target: 'route',
      route: '/projects/professional',
    },
    {
      id: 'page:personal-projects',
      kind: 'page',
      label: 'Personal Projects',
      hint: 'Open-source + side work',
      target: 'route',
      route: '/projects/personal',
    },
    {
      id: 'page:now',
      kind: 'page',
      label: 'Now: Orbit',
      hint: 'Open source contributions and current work',
      keywords: 'GitHub merged pull requests repositories',
      target: 'route',
      route: '/now',
    },
    {
      id: 'page:merge-archive',
      kind: 'page',
      label: 'Merge archive',
      hint: 'Search merged GitHub pull requests',
      target: 'route',
      route: '/now#archive',
    },
    {
      id: 'page:technology',
      kind: 'page',
      label: 'Technology Skills',
      hint: 'Stack trace · Explore projects by technology',
      target: 'route',
      route: '/personal/resume/technology',
    },
  ];

  for (const company of Object.values(COMPANIES)) {
    entries.push({
      id: `company:${company.id}`,
      kind: 'company',
      label: company.displayName,
      hint: `${company.position} · ${company.location}`,
      target: 'route',
      route: company.experienceRoute,
      keywords: `${company.name} ${company.department ?? ''}`,
    });

    for (const project of company.projects) {
      entries.push({
        id: `project:${company.id}:${project.route}`,
        kind: 'project',
        label: project.name,
        hint: `${company.displayName} case study`,
        target: 'route',
        route: `${company.projectsRoute}/${project.route}`,
      });
    }
  }

  for (const personal of generatePersonalProjectsGrid()) {
    const routedChildren = personal.projects.filter((child) => child.route);
    const singleRoute = personal.projects.length === 1 ? routedChildren[0]?.route : undefined;

    entries.push({
      id: `personal:${personal.id}`,
      kind: 'personal',
      label: personal.title,
      hint: personal.category,
      target: 'route',
      route: singleRoute ?? '/projects/personal',
      keywords: personal.technologies.join(' '),
    });

    if (!singleRoute) {
      for (const child of routedChildren) {
        const slug = child.route.split('/').at(-1) ?? child.name.toLowerCase();
        entries.push({
          id: `personal:${personal.id}:${slug}`,
          kind: 'personal',
          label: child.name,
          hint: `${personal.title} case study`,
          target: 'route',
          route: child.route,
          keywords: child.technologies.join(' '),
        });
      }
    }
  }

  return entries;
}

export function rankCommandEntries(entries: readonly CommandEntry[], rawQuery: string): RankedCommandEntry[] {
  const q = rawQuery.trim();
  if (!q) {
    return entries.slice(0, 8).map((entry) => ({
      entry,
      labelSegments: [{ text: entry.label, matched: false }],
    }));
  }

  const ranked: { entry: CommandEntry; score: number; indices: readonly number[] }[] = [];
  for (const entry of entries) {
    const labelMatch = fuzzyMatch(q, entry.label);
    const keywordMatch = entry.keywords ? fuzzyMatch(q, entry.keywords) : null;
    const hintMatch = fuzzyMatch(q, entry.hint);
    const candidates = [
      labelMatch && { score: labelMatch.score * 3, indices: labelMatch.indices },
      keywordMatch && { score: keywordMatch.score, indices: [] as number[] },
      hintMatch && { score: hintMatch.score * 0.6, indices: [] as number[] },
    ].filter((m): m is { score: number; indices: readonly number[] } => m !== null);
    if (!candidates.length) continue;
    const best = candidates.reduce((a, b) => (a.score >= b.score ? a : b));
    const labelIndices = labelMatch?.indices ?? [];
    ranked.push({ entry, score: best.score, indices: labelIndices });
  }

  ranked.sort((a, b) => b.score - a.score);
  return ranked.slice(0, 12).map(({ entry, indices }) => ({
    entry,
    labelSegments: highlightMatch(entry.label, indices),
  }));
}
