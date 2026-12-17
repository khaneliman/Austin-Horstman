import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PersonalCaseStudy, PersonalCaseStudyShellComponent } from '../shared/personal-case-study-shell.component';

@Component({
  selector: 'app-home-manager',
  imports: [PersonalCaseStudyShellComponent],
  template: '<app-personal-case-study-shell [study]="study" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeManagerComponent {
  protected readonly study: PersonalCaseStudy = {
    title: 'Home Manager',
    description:
      'Community-maintained user environment management with Nix modules, focused on reproducible shell, activation, and application configuration workflows.',
    repositoryUrl: 'https://github.com/nix-community/home-manager',
    technologies: ['Nix', 'Home Manager', 'Module System', 'Shell', 'CI'],
    facts: [
      { label: 'Role', value: 'Open Source Maintainer' },
      { label: 'Repository Type', value: 'User Environments' },
      { label: 'Focus', value: 'Activation and CI' },
    ],
    overview:
      'Home Manager is a declarative system for user environments built on Nix modules. It lets users reproduce their shell, app, and service settings consistently across machines with reviewable, versioned configuration definitions.',
    sections: [
      {
        title: 'Contributions and Focus Areas',
        items: [
          'Added and expanded modules for daily workflow support, including desktop tooling integrations and advanced SSH/authorization behavior.',
          'Hardened option handling for edge cases (syncthing, podman, and quote-safe settings) to reduce fragile user environments.',
          'Expanded support for system activation workflows and release-channel updates, including nix-darwin and stable-branch maintenance.',
          'Improved module customization for browsers and Wayland-related setup through PR-backed option work.',
          'Improved reproducibility by reducing drift in startup and activation behavior for complex user environments.',
          'Added practical migration support for legacy configs and contributed maintainer-level review coordination.',
        ],
      },
      {
        title: 'Operational Themes',
        items: [
          'Activation Stability: Reduced brittle startup behavior in mixed shell and service environments through targeted module fixes.',
          'Migration Paths: Added compatibility patterns and explicit migration guidance for legacy configuration formats.',
          'Module Ergonomics: Improved module integration for browser, networking, and desktop-facing options.',
          'CI and Review Throughput: Split CI and improved module test execution to make high-volume review cycles quicker and more reliable.',
        ],
      },
      {
        title: 'Impact and Community',
        items: [
          'Reduced configuration breakage and made setups safer for users with legacy + mixed desktop configurations.',
          'Increased adoption of Home Manager in complex shells/workflow setups by improving module ergonomics.',
          'Improved reliability for cross-platform activation and package-manager workflows.',
          'Raised PR quality through maintainer-level review and module-shaping contributions.',
        ],
      },
    ],
    contributions: {
      repo: 'Home Manager',
      pullRequests: [
        {
          number: 8006,
          title: 'git: break out integrations into separate modules; rfc42 settings migration',
          mergedAt: '2025-10-19',
          impact: 'Broad Git module restructuring and migration work for RFC 42-style settings.',
        },
        {
          number: 7391,
          title: 'ci: split tests into chunks',
          mergedAt: '2025-07-28',
          impact: 'High-engagement CI scalability work for a large module test suite.',
        },
        {
          number: 7304,
          title: 'treewide: implement auto importing for programs/service modules',
          mergedAt: '2025-06-23',
          impact: 'Treewide contributor-workflow improvement that reduced manual module wiring.',
        },
        {
          number: 6664,
          title: 'treewide: zsh initExtra -> initContent',
          mergedAt: '2025-03-22',
          impact: 'Heavily discussed treewide option migration for shell initialization behavior.',
        },
        {
          number: 5341,
          title: 'lib/generators.nix: init toHyprconf generator',
          mergedAt: '2024-04-29',
          impact: 'Added shared generator infrastructure used by Hyprland-adjacent configuration modules.',
        },
        {
          number: 9331,
          title: 'ssh: add RFC 42 settings option',
          mergedAt: '2026-05-18',
          impact: 'Modernized SSH configuration toward structured settings with active review discussion.',
        },
        {
          number: 7399,
          title:
            'mkFirefoxModule: set NoDefaultBookmarks when bookmarks are enabled; librewolf: allow bookmark configuration',
          mergedAt: '2025-07-06',
          impact: 'High-discussion browser module behavior work with user-visible configuration effects.',
        },
        {
          number: 7561,
          title: 'zsh: fix regressions on env var handling; deprecate relative path usage; add news entry',
          mergedAt: '2025-07-28',
          impact: 'Regression fix and deprecation work around common shell environment handling.',
        },
      ],
    },
  };
}
