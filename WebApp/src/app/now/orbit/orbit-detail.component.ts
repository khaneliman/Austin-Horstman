import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  Injector,
  inject,
  model,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  heroArrowDown,
  heroArrowRight,
  heroArrowUpRight,
  heroChevronLeft,
  heroChevronRight,
  heroSparkles,
} from '@ng-icons/heroicons/outline';
import { formatIsoDate } from '../../shared/utils/date.utils';
import { MergeTimelineComponent } from '../archive/merge-timeline.component';
import { type OrbitMerge, repositoryFor } from '../data/orbit-data';
import { ORBIT_REPO_ICONS } from '../data/orbit-icons';

export interface OrbitSelection {
  row: OrbitMerge;
  year?: number;
  archiveOrigin?: OrbitMerge;
}

@Component({
  selector: 'app-orbit-detail',
  imports: [RouterLink, NgIcon, MergeTimelineComponent],
  providers: [
    provideIcons({
      ...ORBIT_REPO_ICONS,
      heroArrowDown,
      heroArrowRight,
      heroArrowUpRight,
      heroChevronLeft,
      heroChevronRight,
      heroSparkles,
    }),
  ],
  templateUrl: './orbit-detail.component.html',
  styleUrl: './orbit-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrbitDetailComponent {
  readonly selection = model.required<OrbitSelection>();
  readonly back = output<OrbitMerge>();
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly projectLink = viewChild.required<ElementRef<HTMLAnchorElement>>('projectLink');
  private readonly browse = viewChild<ElementRef<HTMLAnchorElement>>('browse');
  protected readonly repo = computed(() => repositoryFor(this.selection().row));
  protected readonly date = computed(() => formatIsoDate(this.selection().row.date));
  protected readonly repoUrl = computed(() => 'https://github.com/' + this.repo().slug);
  private readonly year = computed(() => this.selection().year);
  protected readonly sequence = computed(() => {
    const year = this.year();
    return year ? this.repo().rows.filter((row) => row.date.startsWith(year + '-')) : this.repo().rows;
  });
  protected readonly index = computed(() => this.sequence().indexOf(this.selection().row));

  select(selection: OrbitSelection) {
    this.selection.set(selection);
    afterNextRender(
      () => {
        this.projectLink().nativeElement.focus({ preventScroll: true });
        const panel = this.host.nativeElement;
        const view = this.document.defaultView;
        const header = view
          ? parseFloat(view.getComputedStyle(this.document.documentElement).scrollPaddingTop) || 0
          : 0;
        // Show the map above the detail when possible without hiding the focused heading.
        const fits = panel.offsetHeight + header <= (view?.innerHeight ?? 0);
        const block = selection.archiveOrigin ? 'end' : 'nearest';
        panel.scrollIntoView({ block: fits ? block : 'start' });
      },
      { injector: this.injector }
    );
  }

  protected changeYear(year?: number) {
    if (year === undefined || year === this.year()) {
      this.selection.set({ row: this.selection().row });
      if (year === undefined) {
        afterNextRender(() => this.browse()?.nativeElement.focus(), { injector: this.injector });
      }
      return;
    }
    const row = this.repo().rows.find((merge) => merge.date.startsWith(year + '-'));
    if (row) this.selection.set({ row, year });
  }

  protected page(delta: number, opposite: HTMLButtonElement) {
    const next = this.index() + delta;
    const row = this.sequence()[next];
    if (!row) return;
    this.selection.update((current) => ({ ...current, row }));
    if (next === 0 || next === this.sequence().length - 1) {
      afterNextRender(() => opposite.focus({ preventScroll: true }), { injector: this.injector });
    }
  }
}
