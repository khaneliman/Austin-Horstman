import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowUpRight } from '@ng-icons/heroicons/outline';
import { GITHUB_METRICS } from '../shared/data/github-metrics';
import { CountUpDirective } from '../shared/directives/count-up.directive';
import { formatIsoDate } from '../shared/utils/date.utils';

const repositoryPaths: Record<string, string> = {
  Nixpkgs: 'NixOS/nixpkgs',
  'Home Manager': 'nix-community/home-manager',
  Nixvim: 'nix-community/nixvim',
  Waybar: 'Alexays/Waybar',
};

interface ShippedItem {
  title: string;
  repo: string;
  date: string; // ISO YYYY-MM-DD
  href: string;
  tag: 'release' | 'feature' | 'maintenance' | 'workflow' | 'upstream';
}

@Component({
  selector: 'app-now',
  templateUrl: './now.component.html',
  styleUrl: './now.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NgIcon, CountUpDirective],
  providers: [provideIcons({ heroArrowUpRight })],
})
export class NowComponent {
  readonly asOf = formatIsoDate(GITHUB_METRICS.asOf);
  readonly totalMergedPrs = GITHUB_METRICS.totalMergedPrs;
  readonly githubUser = 'khaneliman';
  readonly githubProfileUrl = `https://github.com/${this.githubUser}`;
  // ghchart returns a static SVG, no API key required. Catppuccin teal (#179299)
  // matches the site accent and reads cleanly on both paper and slate.
  readonly heatmapUrl = `https://ghchart.rshah.org/179299/${this.githubUser}`;

  readonly focusItems = [
    {
      title: 'Architecting an agentic legacy-modernization stack',
      body: 'Leading the SECURA Insurance MuleSoft → .NET migration at NRI-NA. Designing the analyze → document → implement → verify loop and the MCP servers, skills, and prompts that drive it.',
    },
    {
      title: 'Maintaining the Nix corner of the ecosystem',
      body: 'Steady contributions across Nixpkgs, Home Manager, and Nixvim: module reliability, updater workflows, and contributor-facing quality work over headline features.',
    },
    {
      title: 'Rebuilding this portfolio',
      body: 'Bringing the Skyline design into Angular, with keyboard navigation, a searchable command palette and a print-friendly résumé.',
    },
    {
      title: 'Frontier-model behavior under repository-scale agents',
      body: 'Tracking how Claude Sonnet 4.x, GPT-5.x, and Codex CLI handle long-context migrations: what holds, what drifts, where deterministic tooling has to step in.',
    },
  ];

  readonly recentlyShipped: ShippedItem[] = [
    {
      title: 'home-manager: set 26.05 as stable',
      repo: 'nix-community/home-manager',
      date: '2026-05-25',
      href: 'https://github.com/nix-community/home-manager/pull/9390',
      tag: 'release',
    },
    {
      title: 'kulala-core: init at 0.6.0; vimPlugins.kulala-nvim → 6.1.0',
      repo: 'NixOS/nixpkgs',
      date: '2026-05-24',
      href: 'https://github.com/NixOS/nixpkgs/pull/523733',
      tag: 'feature',
    },
    {
      title: 'fix(parser): parse implicit first request',
      repo: 'mistweaverco/kulala-core',
      date: '2026-05-26',
      href: 'https://github.com/mistweaverco/kulala-core/pull/45',
      tag: 'upstream',
    },
    {
      title: 'luarocks-packages-updater: normalize license metadata',
      repo: 'NixOS/nixpkgs',
      date: '2026-05-24',
      href: 'https://github.com/NixOS/nixpkgs/pull/523736',
      tag: 'workflow',
    },
    {
      title: 'yaziPlugins: commit updates separately',
      repo: 'NixOS/nixpkgs',
      date: '2026-05-25',
      href: 'https://github.com/NixOS/nixpkgs/pull/523689',
      tag: 'workflow',
    },
    {
      title: 'luaPackages + vimPlugins update burst (2026-05-24)',
      repo: 'NixOS/nixpkgs',
      date: '2026-05-26',
      href: 'https://github.com/NixOS/nixpkgs/pulls?q=is%3Apr+author%3Akhaneliman+is%3Amerged',
      tag: 'maintenance',
    },
  ];

  readonly tagLabels: Record<ShippedItem['tag'], string> = {
    release: 'Release cut',
    feature: 'New package',
    maintenance: 'Maintenance',
    workflow: 'Workflow',
    upstream: 'Upstream',
  };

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

  readonly openSourceRepos = GITHUB_METRICS.repoMetrics.map(({ repo, mergedPrs }) => {
    const query = encodeURIComponent(`is:pr is:merged author:${this.githubUser}`);
    return {
      name: repo,
      mergedPrs,
      href: repositoryPaths[repo]
        ? `https://github.com/${repositoryPaths[repo]}/pulls?q=${query}`
        : this.githubProfileUrl,
    };
  });
  protected readonly largestCount = Math.max(1, ...this.openSourceRepos.map((repo) => repo.mergedPrs));

  formatShipDate(date: string): string {
    return formatIsoDate(date, 'short');
  }
}
