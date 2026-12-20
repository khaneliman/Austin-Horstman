import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HOME_MANAGER_CONTRIBUTIONS } from '../../../shared/data/selected-pull-requests';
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
    repositoryUrl: `https://github.com/${HOME_MANAGER_CONTRIBUTIONS.slug}`,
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
    contributions: HOME_MANAGER_CONTRIBUTIONS,
  };
}
