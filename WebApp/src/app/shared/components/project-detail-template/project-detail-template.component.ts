import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowLeft } from '@ng-icons/heroicons/outline';
import { COMPANIES } from '../../data/companies';
import { ProjectDetailConfig } from '../../interfaces/project-detail.interface';
import { ProjectNavHeaderComponent } from '../project-nav-header/project-nav-header.component';
import { catalogueLink } from './catalogue-link';

@Component({
  selector: 'app-project-detail-template',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, NgTemplateOutlet, RouterLink, ProjectNavHeaderComponent],
  providers: [provideIcons({ heroArrowLeft })],
  templateUrl: './project-detail-template.component.html',
  styleUrl: './project-detail-template.component.scss',
})
export class ProjectDetailTemplateComponent {
  readonly config = input.required<ProjectDetailConfig>();

  private readonly router = inject(Router);
  protected readonly catalogue = computed(() =>
    catalogueLink(this.router.lastSuccessfulNavigation()?.previousNavigation?.finalUrl)
  );
  protected readonly employer = computed(() => {
    const study = this.config();
    return (
      Object.values(COMPANIES).find((company) => company.experienceRoute === study.backRoute)?.displayName ??
      study.companyKey
    );
  });
  protected readonly details = computed(() => {
    const study = this.config();
    return [...(study.technicalDetails ?? []), ...(study.specialSections ?? [])];
  });

  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly progressBar = viewChild.required<ElementRef<HTMLElement>>('progressBar');

  constructor() {
    // The reading-progress bar follows every scroll frame. Writing its transform
    // directly from a passive listener keeps scrolling from re-running change
    // detection over the whole case study.
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view) return;
      let frame = 0;
      const update = () => {
        frame = 0;
        const doc = this.document.documentElement;
        const total = doc.scrollHeight - doc.clientHeight;
        const ratio = total > 0 ? Math.min(1, Math.max(0, view.scrollY / total)) : 0;
        this.progressBar().nativeElement.style.transform = `scaleX(${ratio})`;
      };
      const schedule = () => {
        frame ||= view.requestAnimationFrame(update);
      };
      view.addEventListener('scroll', schedule, { passive: true });
      view.addEventListener('resize', schedule, { passive: true });
      update();
      this.destroyRef.onDestroy(() => {
        view.removeEventListener('scroll', schedule);
        view.removeEventListener('resize', schedule);
        view.cancelAnimationFrame(frame);
      });
    });
  }

  protected readonly estimatedMinutes = computed(() => {
    const cfg = this.config();
    const chunks = [cfg.title, cfg.description, cfg.outcome ?? '', cfg.impact ?? ''];
    for (const section of [cfg.overview, ...this.details()]) {
      chunks.push(section.title, section.content, ...(section.items ?? []));
    }
    chunks.push(...(cfg.keyTakeaways ?? []));
    for (const stat of cfg.quickStats ?? []) chunks.push(stat.label, stat.value);
    for (const feature of cfg.features) chunks.push(feature.title, feature.description);

    const words = chunks
      .join(' ')
      .replace(/<[^>]+>/g, ' ')
      .split(/\s+/)
      .filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
  });
}
