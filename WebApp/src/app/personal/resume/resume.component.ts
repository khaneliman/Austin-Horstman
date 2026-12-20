import { ViewportScroller } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { selectedProjects } from '../../projects/catalogue/catalogue';
import { ProjectListComponent } from '../../projects/catalogue/project-list.component';
import { CareerTimelineComponent } from '../../shared/components/career-timeline/career-timeline.component';
import { COMPANIES, getAllCompanies } from '../../shared/data/companies';
import { GITHUB_METRICS } from '../../shared/data/github-metrics';
import { getPersonalProfile } from '../../shared/data/profile';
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
  imports: [RouterLink, CareerTimelineComponent, ProjectListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumeComponent {
  protected readonly profile = getPersonalProfile();
  protected readonly currentCompany = COMPANIES['nri-na'];
  readonly allCompanies = getAllCompanies();

  readonly featuredProjects = selectedProjects.filter((project) => !project.isNew);

  protected readonly projects = [
    ...this.featuredProjects,
    {
      title: 'Home Manager',
      company: 'Open source',
      description:
        'I contributed SSH and Hyprland improvements, module reliability fixes, and maintenance for stable releases and continuous integration.',
      technologies: ['Nix', 'Open Source', 'Configuration Management'],
      route: '/projects/personal/home-manager',
    },
    {
      title: 'Nixvim',
      company: 'Open source',
      description:
        'I added AI and language server plugin modules and fixed runtime issues with LSP attach events and VIMINIT output loading.',
      technologies: ['Nix', 'Neovim', 'Lua'],
      route: '/projects/personal/nixvim',
    },
    {
      title: 'Nixpkgs',
      company: 'Open source',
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

  protected readonly headings = viewChildren<ElementRef<HTMLHeadingElement>>('sectionHeading');
  protected readonly activeIndex = signal(0);
  private readonly sectionNav = viewChild.required<ElementRef<HTMLElement>>('sectionNav');
  private jumpTarget?: HTMLHeadingElement;
  private previousY = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const scroller = inject(ViewportScroller);
    const route = inject(ActivatedRoute);
    afterNextRender(() => {
      // Router fragment jumps bypass CSS scroll-padding and scroll-margin.
      scroller.setOffset(() => [0, this.headingOffset()]);
      route.fragment.pipe(takeUntilDestroyed(destroyRef)).subscribe((id) => {
        this.jumpTarget = this.headings().find(
          ({ nativeElement }) => nativeElement.parentElement?.id === id
        )?.nativeElement;
        this.trackSection();
      });
      const update = () => this.trackSection();
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
        scroller.setOffset([0, 0]);
      });
    });
  }

  private headingOffset(): number {
    const padding = getComputedStyle(document.documentElement).scrollPaddingTop;
    return parseFloat(padding) + this.sectionNav().nativeElement.offsetHeight;
  }

  private trackSection(): void {
    const nav = this.sectionNav().nativeElement.getBoundingClientRect();
    const { scrollHeight, clientHeight } = document.documentElement;
    const remaining = scrollHeight - clientHeight - window.scrollY;
    const readingLine = nav.bottom + (clientHeight - nav.bottom) / 4;
    const headings = this.headings();
    if (window.scrollY < this.previousY) this.jumpTarget = undefined;
    this.previousY = window.scrollY;

    let active = 0;
    for (const [index, { nativeElement }] of headings.entries()) {
      const top = nativeElement.getBoundingClientRect().top;
      // Reserve a turn for short sections that can't reach the reading line.
      if (top <= readingLine || remaining <= (headings.length - 1 - index) * nav.height + 1) active = index;
      // On tall screens two section jumps can land at the same scroll position.
      if (remaining <= 1 && nativeElement === this.jumpTarget && top >= this.headingOffset() - 1) {
        active = index;
        break;
      }
    }
    this.activeIndex.set(active);
  }

  protected jumpTo(section: HTMLHeadingElement): void {
    this.jumpTarget = section;
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
    this.trackSection();
  }
}
