import { formatIsoDate } from '../../shared/utils/date.utils';
import { type OrbitMerge, orbitMerges, repositoryFor } from './orbit-data';

export interface NowNote {
  readonly title: string;
  readonly body: string;
}

export interface ShippedItem {
  readonly title: string;
  readonly repo: string;
  readonly date: string;
  readonly displayDate: string;
  readonly href: string;
  readonly tag: 'Release' | 'New package' | 'Maintenance' | 'Workflow' | 'Contribution';
}

export const NOW_FOCUS_ITEMS: readonly NowNote[] = [
  {
    title: 'Maintaining the Nix corner of the ecosystem',
    body: 'Steady contributions across Nixpkgs, Home Manager, and Nixvim: module reliability, updater workflows, and contributor-facing quality work over headline features.',
  },
  {
    title: 'Frontier-model behavior under repository-scale agents',
    body: 'Tracking how Claude Sonnet 4.x, GPT-5.x, and Codex CLI handle long-context migrations: what holds, what drifts, where deterministic tooling has to step in.',
  },
];

export const NOW_EXPLORING_ITEMS: readonly NowNote[] = [
  {
    title: 'Separated updater commits',
    body: 'Splitting batch-package updates into per-package commits so reviewers can land them independently and updaters can resume mid-batch.',
  },
  {
    title: 'AI/LSP plugin coverage in Nixvim',
    body: 'Closing gaps in Nixvim module coverage for AI tooling (Copilot, Claude Code, Codex CLI) and recent LSP additions.',
  },
  {
    title: 'Portfolio reading-mode polish',
    body: 'Making long case studies easier to read on screen and on paper, with a reading progress bar and key takeaways.',
  },
];

const PINNED_RELEASES: readonly Omit<ShippedItem, 'displayDate'>[] = [
  {
    title: 'Portfolio v8.0.0: the Skyline redesign',
    repo: 'khaneliman/Austin-Horstman',
    date: '2026-12-19',
    href: 'https://github.com/khaneliman/Austin-Horstman/releases/tag/v8.0.0',
    tag: 'Release',
  },
];

function classifyMergeTag(title: string): ShippedItem['tag'] {
  const lower = title.toLowerCase();
  if (lower.includes('init at ') || lower.includes(': init')) return 'New package';
  if (lower.includes('stable') || lower.includes('release')) return 'Release';
  if (lower.startsWith('ci:') || lower.includes('updater') || lower.includes('workflow')) return 'Workflow';
  if (lower.includes('update') || lower.includes('drop unused')) return 'Maintenance';
  return 'Contribution';
}

/** Pick the latest notable merges across distinct repositories so /now stays synced with merges.json. */
export function buildRecentShipped(merges: readonly OrbitMerge[] = orbitMerges, limit = 6): ShippedItem[] {
  const pinnedRepos = new Set(PINNED_RELEASES.map((release) => release.repo));
  const pickedByRepo = new Map<string, OrbitMerge>();

  for (const merge of merges) {
    const repo = repositoryFor(merge).slug;
    if (pinnedRepos.has(repo)) continue;
    const existing = pickedByRepo.get(repo);
    if (!existing) {
      pickedByRepo.set(repo, merge);
    } else if (existing.date === merge.date && !existing.story && merge.story) {
      pickedByRepo.set(repo, merge);
    }
    if (pickedByRepo.size >= limit && !pickedByRepo.has(repo)) continue;
  }

  const derived: Omit<ShippedItem, 'displayDate'>[] = [...pickedByRepo.entries()]
    .slice(0, limit)
    .map(([repo, merge]) => ({
      title: merge.title,
      repo,
      date: merge.date,
      href: merge.href,
      tag: classifyMergeTag(merge.title),
    }));

  return [...PINNED_RELEASES, ...derived]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((item) => ({ ...item, displayDate: formatIsoDate(item.date) }));
}
