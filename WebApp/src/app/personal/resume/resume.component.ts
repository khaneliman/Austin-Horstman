import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import {
  heroArrowPathRoundedSquare,
  heroChevronRight,
  heroCodeBracket,
  heroDocumentText,
} from '@ng-icons/heroicons/outline';
import { CareerTimelineComponent } from '../../shared/components/career-timeline/career-timeline.component';
import { getAllCompanies, getCompanyWithCalculatedStats } from '../../shared/data/companies';
import { GITHUB_METRICS } from '../../shared/data/github-metrics';
import { getPersonalProfile } from '../../shared/data/profile';
import { getResumeProjectCards, selectProjectCards } from '../../shared/data/projects';
import {
  getAllTechnologyNames,
  getInterestedTechnologies,
  getLearnedTechnologies,
  getProficientTechnologies,
  TechnologySkill,
} from '../../shared/data/technologies';
import { formatIsoDate } from '../../shared/utils/date.utils';

const byProficiency = (a: TechnologySkill, b: TechnologySkill) => (b.skillLevel ?? 0) - (a.skillLevel ?? 0);
const nixpkgsMergedPrs = GITHUB_METRICS.repoMetrics.find((metric) => metric.repo === 'Nixpkgs')?.mergedPrs ?? 0;

@Component({
  selector: 'app-resume',
  templateUrl: './resume.component.html',
  styleUrl: './resume.component.scss',
  imports: [RouterLink, CareerTimelineComponent, NgIconComponent],
  providers: [provideIcons({ heroArrowPathRoundedSquare, heroChevronRight, heroCodeBracket, heroDocumentText })],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumeComponent {
  protected readonly profile = getPersonalProfile();
  protected readonly currentCompany = getCompanyWithCalculatedStats('nri-na');
  readonly allCompanies = getAllCompanies();

  readonly featuredProjects = selectProjectCards(getResumeProjectCards(), [
    'nri-na/mulesoft-migrator',
    'nri-na/underwriting-workbench',
    'nri-na/farmlink-modernization',
  ]);

  protected readonly projects = [
    ...this.featuredProjects,
    {
      title: 'Home Manager',
      company: 'Open source',
      icon: 'heroCodeBracket',
      description:
        'I contributed SSH and Hyprland improvements, module reliability fixes, and maintenance for stable releases and continuous integration.',
      technologies: ['Nix', 'Open Source', 'Configuration Management'],
      route: '/projects/personal/home-manager',
    },
    {
      title: 'Nixvim',
      company: 'Open source',
      icon: 'heroCodeBracket',
      description:
        'I added AI and language server plugin modules and fixed runtime issues with LSP attach events and VIMINIT output loading.',
      technologies: ['Nix', 'Neovim', 'Lua'],
      route: '/projects/personal/nixvim',
    },
    {
      title: 'Nixpkgs',
      company: 'Open source',
      icon: 'heroCodeBracket',
      description: `I maintain packages, metadata, and Lua and Neovim plugins. As of ${formatIsoDate(GITHUB_METRICS.asOf)}, ${nixpkgsMergedPrs} of my pull requests had merged.`,
      technologies: ['Nix', 'Darwin', 'Package Management'],
      route: '/projects/personal/nixpkgs',
    },
  ];

  protected readonly technologyCount = getAllTechnologyNames().length;
  readonly proficientTechnologies = getProficientTechnologies().sort(byProficiency);
  readonly learnedTechnologies = getLearnedTechnologies().sort(byProficiency);
  readonly interestedTechnologies = getInterestedTechnologies();
  protected readonly skillGroups = [
    { title: 'Proficient', skills: this.proficientTechnologies },
    { title: 'Learned', skills: this.learnedTechnologies },
    { title: 'Interested', skills: this.interestedTechnologies },
  ];

  protected jumpTo(section: HTMLElement): void {
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
  }
}
