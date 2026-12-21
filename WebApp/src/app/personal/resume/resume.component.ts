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
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight, heroChevronDown, heroPrinter, heroTrophy } from '@ng-icons/heroicons/outline';
import { CareerTimelineComponent } from '../../shared/components/career-timeline/career-timeline.component';
import { COMPANIES, FARMLINK_ACHIEVEMENTS, getAllCompanies } from '../../shared/data/companies';
import { getPersonalProfile } from '../../shared/data/profile';
import { SITE_URL } from '../../shared/data/site';
import { useAnchorOffset } from '../../shared/utils/anchor-offset';
import { CourseworkComponent } from './education/foxvalley/coursework.component';
import { ResumeProjectsComponent } from './resume-projects.component';
import { ResumeSkillsComponent } from './resume-skills.component';

@Component({
  selector: 'app-resume',
  templateUrl: './resume.component.html',
  styleUrl: './resume.component.scss',
  imports: [
    RouterLink,
    NgIcon,
    CareerTimelineComponent,
    ResumeProjectsComponent,
    ResumeSkillsComponent,
    CourseworkComponent,
  ],
  providers: [provideIcons({ heroArrowRight, heroChevronDown, heroPrinter, heroTrophy })],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumeComponent {
  protected readonly profile = getPersonalProfile();
  protected readonly website = SITE_URL;
  protected readonly currentCompany = COMPANIES['nri-na'];
  protected readonly allCompanies = getAllCompanies();
  protected readonly highlights = FARMLINK_ACHIEVEMENTS;

  protected readonly showHighlights = signal(false);
  protected readonly showCoursework = signal(false);
  protected readonly headings = viewChildren<ElementRef<HTMLHeadingElement>>('sectionHeading');
  protected readonly activeIndex = signal(0);
  private readonly sectionNav = viewChild.required<ElementRef<HTMLElement>>('sectionNav');
  private readonly headingOffset = useAnchorOffset(() => this.sectionNav().nativeElement.offsetHeight);
  private jumpTarget?: HTMLHeadingElement;
  private previousY = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const route = inject(ActivatedRoute);
    afterNextRender(() => {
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
      });
    });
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

  protected printResume(): void {
    window.print();
  }

  protected jumpTo(section: HTMLHeadingElement): void {
    this.jumpTarget = section;
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
    this.trackSection();
  }
}
