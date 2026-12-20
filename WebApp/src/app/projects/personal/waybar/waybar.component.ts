import { ChangeDetectionStrategy, Component } from '@angular/core';
import { WAYBAR_CONTRIBUTIONS } from '../../../shared/data/selected-pull-requests';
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
    repositoryUrl: `https://github.com/${WAYBAR_CONTRIBUTIONS.slug}`,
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
    contributions: WAYBAR_CONTRIBUTIONS,
  };
}
