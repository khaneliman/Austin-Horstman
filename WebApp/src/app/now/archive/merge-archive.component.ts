import { DecimalPipe } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  Injector,
  inject,
  input,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  heroArrowUpRight,
  heroChevronDown,
  heroChevronLeft,
  heroChevronRight,
  heroMagnifyingGlass,
  heroSparkles,
} from '@ng-icons/heroicons/outline';
import { useAnchorOffset } from '../../shared/utils/anchor-offset';
import { formatIsoDate } from '../../shared/utils/date.utils';
import { type OrbitMerge, orbitDate, orbitRepositories, repositoryFor } from '../data/orbit-data';
import { ORBIT_REPO_ICONS } from '../data/orbit-icons';
import {
  type ArchiveFilters,
  allMerges,
  archivePage,
  archiveQuery,
  parseArchiveFilters,
  searchMerges,
} from './merge-archive';
import { MergeTimelineComponent } from './merge-timeline.component';

@Component({
  selector: 'app-merge-archive',
  imports: [DecimalPipe, MergeTimelineComponent, NgIcon],
  providers: [
    provideIcons({
      ...ORBIT_REPO_ICONS,
      heroArrowUpRight,
      heroChevronDown,
      heroChevronLeft,
      heroChevronRight,
      heroMagnifyingGlass,
      heroSparkles,
    }),
  ],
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
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly planets = viewChildren<ElementRef<HTMLButtonElement>>('planet');
  protected searchEdit?: symbol;

  protected readonly asOf = formatIsoDate(orbitDate);
  protected readonly repositories = [...orbitRepositories].sort((a, b) => a.slug.localeCompare(b.slug, 'en'));
  protected readonly filters = computed(() => parseArchiveFilters(this.params()));
  protected readonly matches = computed(() => searchMerges(this.filters()));
  protected readonly highlights = computed(() => {
    const year = this.filters().year;
    return this.matches().filter((row) => row.impact && (!year || row.date.startsWith(year + '-'))).length;
  });
  protected readonly results = computed(() =>
    archivePage(this.matches(), this.filters().year, Number(this.params().get('page')))
  );
  protected readonly resultRows = computed(() =>
    this.results().rows.map((row) => ({ row, project: repositoryFor(row) }))
  );
  protected readonly pageNumbers = computed(() => {
    const { pages, page } = this.results();
    const middle = Math.max(3, Math.min(page, pages - 2));
    return Array.from({ length: pages }, (_, i) => i + 1).filter(
      (n) => n === 1 || n === pages || Math.abs(n - middle) <= 1
    );
  });

  constructor() {
    useAnchorOffset();
  }

  protected searchFor(query: string) {
    this.searchEdit ??= Symbol();
    void this.update({ query }, 1, this.searchEdit);
  }

  protected chooseYear(year: number) {
    const clearing = this.filters().year === year;
    // Clearing a year with no matches disables its button.
    if (clearing && !this.results().total) this.search().nativeElement.focus();
    void this.update({ year: clearing ? undefined : year });
  }

  protected update(change: Partial<ArchiveFilters>, page = 1, edit?: symbol) {
    return this.router.navigate([], {
      relativeTo: this.route,
      queryParams: archiveQuery({ ...this.filters(), ...change }, page),
      queryParamsHandling: 'merge',
      fragment: 'archive',
      // Coalesce keystrokes only within the same edit, never across Back or a filter change.
      info: edit,
      replaceUrl: edit !== undefined && this.router.lastSuccessfulNavigation()?.extras.info === edit,
      scroll: 'manual',
    });
  }

  focusResult(row: OrbitMerge) {
    const index = this.results().rows.indexOf(row);
    const target = this.planets()[index]?.nativeElement ?? this.search().nativeElement;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'center' });
  }

  protected clear() {
    void this.update(allMerges);
    this.search().nativeElement.focus();
  }

  protected onSearchKey(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    this.focusFirst();
  }

  private focusFirst() {
    const first = this.first()?.nativeElement;
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: 'nearest' });
  }

  protected async goTo(page: number) {
    if (!(await this.update({}, page))) return;
    afterNextRender(() => this.focusFirst(), { injector: this.injector });
  }
}
