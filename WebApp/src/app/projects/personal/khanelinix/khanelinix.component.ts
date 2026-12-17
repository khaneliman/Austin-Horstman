import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PersonalCaseStudy, PersonalCaseStudyShellComponent } from '../shared/personal-case-study-shell.component';

const supportedPlatforms = [
  'macOS with nix-darwin integration.',
  'NixOS with custom system configurations.',
  'Windows Subsystem for Linux (WSL).',
];

@Component({
  selector: 'app-khanelinix',
  imports: [PersonalCaseStudyShellComponent],
  template: '<app-personal-case-study-shell [study]="study" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KhanelinixComponent {
  protected readonly study: PersonalCaseStudy = {
    title: 'Khanelinix',
    description:
      'A personal Nix system that unifies workstation and user environment management across macOS, NixOS, and WSL with explicit modular boundaries.',
    repositoryUrl: 'https://github.com/khaneliman/khanelinix',
    technologies: [
      'Nix',
      'NixOS',
      'Nix-Darwin',
      'Home Manager',
      'Flake Parts',
      'Hyprland',
      'Wayland',
      'sops-nix',
      'Cachix',
    ],
    facts: [
      { label: 'Platforms', value: `${supportedPlatforms.length}` },
      { label: 'Configuration Scope', value: 'System + User' },
      { label: 'Primary Domain', value: 'Infrastructure' },
      { label: 'Started', value: 'March 2023' },
    ],
    overview:
      'Khanelinix is a personal Nix-based system for reproducible cross-platform environments. It coordinates system and user configuration using Nix flakes and modular composition patterns across macOS, NixOS, and WSL. Home Manager keeps my desktop, terminal, and dotfiles consistent across those systems.',
    sections: [
      {
        title: 'Key Features',
        items: [
          'Modular system configuration across macOS, NixOS, and Windows Subsystem for Linux (WSL).',
          'Comprehensive Home Manager configurations for reproducible user environments.',
          'Custom Neovim configuration integration (Khanelivim).',
          'Secret management with sops-nix for secure configuration.',
          'Continuous integration and caching support with Cachix.',
          'Organization through flake-parts for modular maintainability.',
        ],
      },
      {
        title: 'Technical Architecture',
        items: [
          'Advanced declarative system configuration with Nix flakes.',
          'Cross-platform consistency across Linux/macOS/WSL boundaries.',
          'Custom library functions extending nixpkgs and system behavior.',
          'Reproducible development environment setup for day-to-day workflows.',
          'Modern desktop configurations using Hyprland and Wayland.',
        ],
      },
      { title: 'Supported Platforms', items: supportedPlatforms },
      {
        title: 'Practical Impact',
        items: [
          'Kept configurations portable across Linux/macOS/WSL for smoother workstation resets and lower setup overhead.',
          'Encapsulated secret handling and activation behavior into reproducible modules.',
          'Reduced system drift by expressing environment setup as composable, reviewable code.',
        ],
      },
    ],
  };
}
