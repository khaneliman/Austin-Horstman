import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NIXPKGS_CONTRIBUTIONS } from '../../../shared/data/selected-pull-requests';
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
    repositoryUrl: `https://github.com/${NIXPKGS_CONTRIBUTIONS.slug}`,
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
    contributions: NIXPKGS_CONTRIBUTIONS,
  };
}
