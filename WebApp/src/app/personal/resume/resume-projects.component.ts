import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight, heroBriefcase, heroChevronRight, heroMinus, heroPlus } from '@ng-icons/heroicons/outline';
import { simpleNixos } from '@ng-icons/simple-icons';
import { selectedProjects } from '../../projects/catalogue/catalogue';
import { GITHUB_METRICS } from '../../shared/data/github-metrics';
import { GridKeyboardNavDirective } from '../../shared/directives/grid-keyboard-nav.directive';
import { formatIsoDate } from '../../shared/utils/date.utils';

const nixpkgsMergedPrs = GITHUB_METRICS.repoMetrics.find((metric) => metric.repo === 'Nixpkgs')?.mergedPrs ?? 0;
const openSource = [
  {
    title: 'Home Manager',
    description:
      'I contributed SSH and Hyprland improvements, module reliability fixes, and maintenance for stable releases and continuous integration.',
    technologies: ['Nix', 'Open Source', 'Configuration Management'],
    route: '/projects/personal/home-manager',
  },
  {
    title: 'Nixvim',
    description:
      'I added AI and language server plugin modules and fixed runtime issues with LSP attach events and VIMINIT output loading.',
    technologies: ['Nix', 'Neovim', 'Lua'],
    route: '/projects/personal/nixvim',
  },
  {
    title: 'Nixpkgs',
    description: `I maintain packages, metadata, and Lua and Neovim plugins. As of ${formatIsoDate(GITHUB_METRICS.asOf)}, ${nixpkgsMergedPrs} of my pull requests had merged.`,
    technologies: ['Nix', 'Darwin', 'Package Management'],
    route: '/projects/personal/nixpkgs',
  },
];

@Component({
  selector: 'app-resume-projects',
  templateUrl: './resume-projects.component.html',
  styleUrl: './resume-projects.component.scss',
  imports: [RouterLink, NgIcon, GridKeyboardNavDirective],
  providers: [provideIcons({ heroArrowRight, heroChevronRight, heroMinus, heroPlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumeProjectsComponent {
  protected readonly groups = [
    {
      title: 'Professional',
      icon: heroBriefcase,
      projects: selectedProjects.filter((project) => !project.isNew),
      link: 'View professional projects',
      route: '/projects/professional',
    },
    {
      title: 'Open source',
      icon: simpleNixos,
      projects: openSource,
      link: 'View personal projects',
      route: '/projects/personal',
    },
  ];
  protected readonly previewState = signal<ReadonlyMap<string, boolean>>(new Map());

  protected togglePreview(route: string, expanded: boolean): void {
    this.previewState.update((current) => {
      const next = new Map(current);
      next.set(route, expanded);
      return next;
    });
  }
}
