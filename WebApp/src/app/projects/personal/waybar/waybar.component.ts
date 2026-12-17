import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PersonalCaseStudy, PersonalCaseStudyShellComponent } from '../shared/personal-case-study-shell.component';

@Component({
  selector: 'app-waybar',
  imports: [PersonalCaseStudyShellComponent],
  template: '<app-personal-case-study-shell [study]="study" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WaybarComponent {
  protected readonly study: PersonalCaseStudy = {
    title: 'Waybar Contributions',
    description:
      'Sustained C++ contributions to Waybar, the highly customizable Wayland status bar, focused on Hyprland and niri compositor support, the shared module framework, and runtime stability.',
    repositoryUrl: 'https://github.com/Alexays/Waybar',
    technologies: ['C++', 'GTK', 'Wayland', 'Hyprland', 'Meson', 'CI/CD'],
    facts: [
      { label: 'Language', value: 'C++' },
      { label: 'Specialty', value: 'Hyprland' },
      { label: 'Active Since', value: 'Aug 2023' },
    ],
    overview:
      'Waybar is a highly customizable status bar for Wayland compositors, written in C++ with GTK. It is widely used across Hyprland, Sway, niri, and other Wayland desktops, with a module system that surfaces system state and an active contributor review process.',
    sections: [
      {
        title: 'Contributions and Specialization',
        items: [
          'Extended compositor support across the Hyprland and niri modules, including workspace handling, urgent state, and socket-backed event flows.',
          'Added features at the shared AModule base, such as a cursor configuration option, that affect interaction behavior across modules.',
          'Hardened runtime behavior by bounding SafeSignal queue growth under burst load and handling empty Hyprland socket responses.',
          'Improved configuration ergonomics, including standardizing persistent_workspaces to kebab-case persistent-workspaces.',
          'Invested in project health: reorganized tests, bootstrapped Hyprland module testing, and maintained the Nix build, formatting, and CI workflows.',
        ],
      },
      {
        title: 'Impact and Scale',
        items: [
          'Improved reliability of the Hyprland and niri integrations relied on by Wayland desktop users.',
          'Reduced memory and stability risks in core utilities under high-frequency signal load.',
          'Strengthened maintainability through test organization, clang/treefmt formatting, and a healthy Nix build.',
        ],
      },
      {
        title: 'Where I Focus',
        items: [
          'Hyprland & niri: Workspace handling, urgent state, and socket-backed event integration for modern Wayland compositors.',
          'Module Framework: Enhancements at the shared AModule base that ripple across every module.',
          'Stability & Performance: Bounded queues, defensive socket handling, and crash-resistance fixes under real-world load.',
          'Project Health: Test organization, clang/treefmt formatting, and reproducible Nix builds and CI.',
        ],
      },
    ],
    contributions: {
      repo: 'Waybar',
      pullRequests: [
        {
          number: 3398,
          title: 'AModule: Cursor config option',
          mergedAt: '2024-07-17',
          impact:
            'High-discussion change adding a cursor configuration option at the shared AModule base, affecting pointer behavior across modules.',
        },
        {
          number: 4890,
          title: 'fix(util): bound SafeSignal queue growth under burst load',
          mergedAt: '2026-03-01',
          impact: 'Bounded SafeSignal queue growth to prevent unbounded memory use under burst signal load.',
        },
        {
          number: 4834,
          title: 'feat(niri): niri depends on socket',
          mergedAt: '2026-02-23',
          impact: 'Wired the niri module to its socket dependency for reliable event handling on the niri compositor.',
        },
        {
          number: 2486,
          title: 'feat: hyprland workspaces add sort-by',
          mergedAt: '2023-09-11',
          impact: 'Added configurable workspace sort ordering to the Hyprland module.',
        },
        {
          number: 3389,
          title: 'modules/hyprland/backend: handle empty socket response',
          mergedAt: '2024-06-28',
          impact: 'Hardened the Hyprland backend against empty socket responses.',
        },
        {
          number: 2429,
          title: 'Hyprland urgent class support',
          mergedAt: '2023-08-24',
          impact: 'Added urgent-window class support to the Hyprland workspaces module.',
        },
        {
          number: 3345,
          title: 'Organize tests and start Hyprland testing',
          mergedAt: '2024-06-10',
          impact: 'Reorganized the test suite and bootstrapped Hyprland module testing.',
        },
        {
          number: 2468,
          title: 'deprecate persistent_workspaces in favor of persistent-workspaces',
          mergedAt: '2023-09-11',
          impact: 'Standardized workspace configuration naming to kebab-case while keeping the prior key working.',
        },
      ],
    },
  };
}
