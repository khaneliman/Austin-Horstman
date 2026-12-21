import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  Injector,
  inject,
  model,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight, heroChevronLeft, heroChevronRight, heroSparkles } from '@ng-icons/heroicons/outline';
import { formatIsoDate } from '../shared/utils/date.utils';
import { monthlyActivity, type OrbitMerge, orbitAuthor, repositoryFor } from './orbit-data';

export interface OrbitSelection {
  row: OrbitMerge;
  year?: number;
}

@Component({
  selector: 'app-orbit-detail',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ heroArrowRight, heroChevronLeft, heroChevronRight, heroSparkles })],
  templateUrl: './orbit-detail.component.html',
  styleUrl: './orbit-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrbitDetailComponent {
  readonly selection = model.required<OrbitSelection>();
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly projectLink = viewChild.required<ElementRef<HTMLAnchorElement>>('projectLink');
  private readonly browse = viewChild<ElementRef<HTMLAnchorElement>>('browse');
  protected readonly repo = computed(() => repositoryFor(this.selection().row));
  protected readonly activity = computed(() => monthlyActivity(this.repo()));
  protected readonly date = computed(() => formatIsoDate(this.selection().row.date));
  protected readonly repoUrl = computed(() => 'https://github.com/' + this.repo().slug);
  protected readonly pullsUrl = computed(() => {
    const query = encodeURIComponent(`is:pr is:merged author:${orbitAuthor}`);
    return `${this.repoUrl()}/pulls?q=${query}`;
  });
  private readonly year = computed(() => this.selection().year);
  protected readonly sequence = computed(() => {
    const year = this.year();
    return year ? this.repo().rows.filter((row) => row.date.startsWith(year + '-')) : this.repo().rows;
  });
  protected readonly index = computed(() => this.sequence().indexOf(this.selection().row));

  select(row: OrbitMerge) {
    this.selection.set({ row });
    afterNextRender(
      () => {
        this.projectLink().nativeElement.focus({ preventScroll: true });
        this.host.nativeElement.scrollIntoView({ block: 'nearest' });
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
    this.selection.set({ row, year: this.year() });
    if (next === 0 || next === this.sequence().length - 1) {
      afterNextRender(() => opposite.focus({ preventScroll: true }), { injector: this.injector });
    }
  }
}
