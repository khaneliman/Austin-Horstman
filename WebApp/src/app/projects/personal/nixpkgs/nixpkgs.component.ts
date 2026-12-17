import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PersonalCaseStudy, PersonalCaseStudyShellComponent } from '../shared/personal-case-study-shell.component';

@Component({
  selector: 'app-nixpkgs',
  imports: [PersonalCaseStudyShellComponent],
  template: '<app-personal-case-study-shell [study]="study" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NixpkgsComponent {
  protected readonly study: PersonalCaseStudy = {
    title: 'Nixpkgs Maintenance',
    description:
      'High-volume open-source package maintenance across Nixpkgs, focused on updater workflows, metadata quality, Darwin compatibility, and editor/tooling ecosystems.',
    repositoryUrl: 'https://github.com/NixOS/nixpkgs',
    technologies: ['Nix', 'NixOS', 'Darwin/macOS', 'Shell Scripting', 'CI/CD'],
    facts: [
      { label: 'Repository Scale', value: '80k+' },
      { label: 'Specialty', value: 'Darwin' },
      { label: 'Active Since', value: 'May 2023' },
    ],
    overview:
      'Nixpkgs is the largest, most up-to-date package repository for the Nix package manager and NixOS Linux distribution. The repository serves as the central hub for packages in the Nix ecosystem, with reproducible builds across platforms and a large contributor review process.',
    sections: [
      {
        title: 'Contributions and Specialization',
        items: [
          'Maintained high-volume package updates across luaPackages, vimPlugins, yaziPlugins, and related ecosystems.',
          'Added and stabilized package metadata workflows, including changelog and updater integration for reproducible maintenance.',
          'Automated maintenance throughput with commit-splitting and updater-helper patterns for large-scale dependency refreshes.',
          'Contributed package quality improvements for Darwin/macOS-adjacent packages and tooling with user-facing impact.',
          'Added requested packages and updates to keep toolchains current for editor and terminal workflows.',
          'Contributed to broad ecosystem health by strengthening package metadata consistency and maintenance ergonomics.',
        ],
      },
      {
        title: 'Impact and Scale',
        items: [
          'Improved package refresh cycles for high-velocity ecosystems used by language tooling and editors.',
          'Strengthened package hygiene with standardized license and changelog metadata updates.',
          'Contributed to reproducible multi-platform builds through consistent package definitions and metadata updates.',
        ],
      },
      {
        title: 'Darwin Platform Specialization',
        items: [
          'macOS Compatibility: Ensuring packages work correctly across macOS versions and architectures.',
          'Platform-Specific Builds: Managing Darwin-specific build processes and dependency behavior.',
          'Cross-Platform Testing: Validating package behavior across Linux and macOS systems.',
          'Community Support: Helping users and maintainers keep package installation and configuration reliable.',
        ],
      },
    ],
    contributions: {
      repo: 'Nixpkgs',
      pullRequests: [
        {
          number: 352277,
          title: 'neovim-require-check-hook: auto discover modules to require',
          mergedAt: '2024-12-03',
          impact: 'High-discussion infrastructure PR that improved automated validation for Neovim plugin packaging.',
        },
        {
          number: 370445,
          title: 'treewide: unpin apple-sdk_11',
          mergedAt: '2025-01-03',
          impact: 'Treewide Darwin maintenance that moved packages away from older Apple SDK assumptions.',
        },
        {
          number: 396196,
          title: 'yaziPlugins: init',
          mergedAt: '2025-04-10',
          impact: 'Introduced a new plugin packaging area for the Yazi ecosystem.',
        },
        {
          number: 510468,
          title: 'nixpkgs-plugin-update: prefer release tags by default',
          mergedAt: '2026-04-19',
          impact: 'Improved update quality by preferring release artifacts over arbitrary source snapshots.',
        },
        {
          number: 405955,
          title:
            'pluginupdate.py: GITHUB_API_TOKEN -> GITHUB_TOKEN; nvim-treesitter/update.py: source from nurr; vimPlugins.nvim-treesitter: update grammars',
          mergedAt: '2025-05-18',
          impact:
            'Touched updater authentication and nvim-treesitter grammar maintenance, both active contributor workflows.',
        },
        {
          number: 513747,
          title: 'vimPluginsUpdater: generate plugin licenses',
          mergedAt: '2026-04-27',
          impact: 'Added license generation to reduce metadata drift across plugin updates.',
        },
        {
          number: 352621,
          title: 'yabai: refactor new sdk pattern; switch to apple-sdk_15; 7.1.4 -> 7.1.5',
          mergedAt: '2024-11-04',
          impact: 'High-engagement Darwin package work around newer Apple SDK packaging patterns.',
        },
        {
          number: 520106,
          title: 'yaziPlugins: support finalAttrs pattern; yazi{Plugins}: add meta.changelog',
          mergedAt: '2025-05-14',
          impact: 'Improved package structure and changelog metadata for the Yazi plugin set.',
        },
      ],
    },
  };
}
