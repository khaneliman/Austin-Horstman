import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  heroArrowDown,
  heroArrowUpRight,
  heroBars3BottomLeft,
  heroCodeBracket,
  heroHome,
  heroMagnifyingGlass,
  heroSparkles,
  heroWindow,
  heroXMark,
} from '@ng-icons/heroicons/outline';
import { simpleNeovim, simpleNixos } from '@ng-icons/simple-icons';
import { formatIsoDate } from '../shared/utils/date.utils';
import { highlightCount } from './merge-archive';
import { MergeArchiveComponent } from './merge-archive.component';
import {
  featuredRepositories,
  type OrbitMerge,
  orbitAuthor,
  orbitDate,
  orbitMerges,
  orbitRepositories,
  repositoryFor,
} from './orbit-data';
import { OrbitDetailComponent, type OrbitSelection } from './orbit-detail.component';
import { OrbitMapComponent } from './orbit-map.component';
import { OrbitPickerComponent } from './orbit-picker.component';

function openingStory(): OrbitMerge {
  const row = featuredRepositories.find((p) => p.lead.story?.route === 'waybar')?.lead ?? orbitMerges[0];
  if (!row) throw new Error('Expected at least one public merge');
  return row;
}

interface ShippedItem {
  title: string;
  repo: string;
  date: string; // ISO YYYY-MM-DD
  href: string;
  tag: 'Release' | 'New package' | 'Maintenance' | 'Workflow';
}

@Component({
  selector: 'app-now',
  templateUrl: './now.component.html',
  styleUrl: './now.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DecimalPipe,
    RouterLink,
    NgIcon,
    OrbitMapComponent,
    OrbitDetailComponent,
    OrbitPickerComponent,
    MergeArchiveComponent,
  ],
  providers: [
    provideIcons({
      heroArrowDown,
      heroArrowUpRight,
      heroBars3BottomLeft,
      heroCodeBracket,
      heroHome,
      heroMagnifyingGlass,
      heroSparkles,
      heroWindow,
      heroXMark,
      simpleNeovim,
      simpleNixos,
    }),
  ],
})
export class NowComponent {
  protected readonly selection = signal<OrbitSelection>({ row: openingStory() });
  protected readonly project = computed(() => repositoryFor(this.selection().row));
  protected readonly featured = featuredRepositories;
  protected readonly snapshotDate = orbitDate;
  protected readonly asOf = formatIsoDate(orbitDate);
  protected readonly totalMergedPrs = orbitMerges.length;
  protected readonly highlightCount = highlightCount;
  protected readonly repoCount = orbitRepositories.length;
  readonly githubUser = orbitAuthor;
  readonly githubProfileUrl = `https://github.com/${this.githubUser}`;
  // ghchart returns a static SVG, no API key required. Catppuccin teal (#179299)
  // matches the site accent and reads cleanly on both paper and slate.
  readonly heatmapUrl = `https://ghchart.rshah.org/179299/${this.githubUser}`;

  readonly focusItems = [
    {
      title: 'Maintaining the Nix corner of the ecosystem',
      body: 'Steady contributions across Nixpkgs, Home Manager, and Nixvim: module reliability, updater workflows, and contributor-facing quality work over headline features.',
    },
    {
      title: 'Frontier-model behavior under repository-scale agents',
      body: 'Tracking how Claude Sonnet 4.x, GPT-5.x, and Codex CLI handle long-context migrations: what holds, what drifts, where deterministic tooling has to step in.',
    },
  ];

  protected readonly shipped = (
    [
      {
        title: 'Portfolio v8.0.0: the Skyline redesign',
        repo: 'khaneliman/Austin-Horstman',
        date: '2026-12-19',
        href: 'https://github.com/khaneliman/Austin-Horstman/releases/tag/v8.0.0',
        tag: 'Release',
      },
      {
        title: 'Lua package updates',
        repo: 'NixOS/nixpkgs',
        date: '2026-05-26',
        href: 'https://github.com/NixOS/nixpkgs/pull/523633',
        tag: 'Maintenance',
      },
      {
        title: 'home-manager: set 26.05 as stable',
        repo: 'nix-community/home-manager',
        date: '2026-05-25',
        href: 'https://github.com/nix-community/home-manager/pull/9390',
        tag: 'Release',
      },
      {
        title: 'yaziPlugins: commit updates separately',
        repo: 'NixOS/nixpkgs',
        date: '2026-05-25',
        href: 'https://github.com/NixOS/nixpkgs/pull/523689',
        tag: 'Workflow',
      },
      {
        title: 'Vim plugin updates',
        repo: 'NixOS/nixpkgs',
        date: '2026-05-25',
        href: 'https://github.com/NixOS/nixpkgs/pull/523651',
        tag: 'Maintenance',
      },
      {
        title: 'luarocks-packages-updater: normalize license metadata',
        repo: 'NixOS/nixpkgs',
        date: '2026-05-24',
        href: 'https://github.com/NixOS/nixpkgs/pull/523736',
        tag: 'Workflow',
      },
      {
        title: 'kulala-core: init at 0.6.0; vimPlugins.kulala-nvim → 6.1.0',
        repo: 'NixOS/nixpkgs',
        date: '2026-05-24',
        href: 'https://github.com/NixOS/nixpkgs/pull/523733',
        tag: 'New package',
      },
    ] satisfies ShippedItem[]
  ).map((item) => ({ ...item, displayDate: formatIsoDate(item.date) }));

  readonly exploring = [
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
}
