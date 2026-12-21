import { DecimalPipe, ViewportScroller } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  type ElementRef,
  Injector,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroChevronDown, heroChevronLeft, heroChevronRight } from '@ng-icons/heroicons/outline';
import { formatIsoDate } from '../shared/utils/date.utils';
import {
  type ArchiveFilters,
  allMerges,
  archivePage,
  archiveQuery,
  parseArchiveFilters,
  searchMerges,
} from './merge-archive';
import { MergeTimelineComponent } from './merge-timeline.component';
import { type OrbitMerge, orbitDate, orbitRepositories, repositoryFor } from './orbit-data';

@Component({
  selector: 'app-merge-archive',
  imports: [DecimalPipe, MergeTimelineComponent, NgIcon],
  providers: [provideIcons({ heroChevronDown, heroChevronLeft, heroChevronRight })],
  templateUrl: './merge-archive.component.html',
  styleUrl: './merge-archive.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MergeArchiveComponent {
  readonly selected = input.required<OrbitMerge>();
  readonly locate = output<OrbitMerge>();
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  private readonly first = viewChild<ElementRef<HTMLAnchorElement>>('result');
  private readonly summary = viewChild.required<ElementRef<HTMLElement>>('summary');

  protected readonly asOf = formatIsoDate(orbitDate);
  protected readonly repositories = [...orbitRepositories].sort((a, b) => a.slug.localeCompare(b.slug, 'en'));
  protected readonly repositoryFor = repositoryFor;
  protected readonly filters = computed(() => parseArchiveFilters(this.params()));
  protected readonly matches = computed(() => searchMerges(this.filters()));
  protected readonly highlights = computed(() => {
    const year = this.filters().year;
    return this.matches().filter((row) => row.impact && (!year || row.date.startsWith(year + '-'))).length;
  });
  protected readonly results = computed(() =>
    archivePage(this.matches(), this.filters().year, Number(this.params().get('page')))
  );
  protected readonly pageNumbers = computed(() => {
    const { pages, page } = this.results();
    const middle = Math.max(3, Math.min(page, pages - 2));
    return Array.from({ length: pages }, (_, i) => i + 1).filter(
      (n) => n === 1 || n === pages || Math.abs(n - middle) <= 1
    );
  });

  constructor() {
    // Angular fragment scrolling bypasses the sticky header's CSS scroll padding.
    const scroller = inject(ViewportScroller);
    scroller.setOffset(() => [0, parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)]);
    inject(DestroyRef).onDestroy(() => scroller.setOffset([0, 0]));
  }

  protected update(change: Partial<ArchiveFilters>, page = 1) {
    return this.router.navigate([], {
      relativeTo: this.route,
      queryParams: archiveQuery({ ...this.filters(), ...change }, page),
      queryParamsHandling: 'merge',
      fragment: 'archive',
      // Back should undo a search, not replay each keystroke.
      replaceUrl: !!(change.query && this.filters().query),
      scroll: 'manual',
    });
  }

  protected clear(search: HTMLInputElement) {
    void this.update(allMerges);
    search.focus();
  }

  protected async goTo(page: number) {
    if (!(await this.update({}, page))) return;
    afterNextRender(
      () => {
        this.first()?.nativeElement.focus({ preventScroll: true });
        this.summary().nativeElement.scrollIntoView({ block: 'nearest' });
      },
      { injector: this.injector }
    );
  }
}
