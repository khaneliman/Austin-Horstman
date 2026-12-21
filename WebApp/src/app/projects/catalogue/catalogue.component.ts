import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, convertToParamMap, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  heroArrowPath,
  heroArrowRight,
  heroArrowUpRight,
  heroMagnifyingGlass,
  heroXMark,
} from '@ng-icons/heroicons/outline';
import { ProjectListComponent } from '../../shared/components/project-list/project-list.component';
import {
  CatalogueFilters,
  catalogueQuery,
  companies,
  filterCatalogue,
  parseCatalogueFilters,
  technologies,
  technologyCounts,
} from '../../shared/data/catalogue';

@Component({
  selector: 'app-project-catalogue',
  imports: [RouterLink, NgIcon, ProjectListComponent],
  providers: [provideIcons({ heroArrowPath, heroArrowRight, heroArrowUpRight, heroMagnifyingGlass, heroXMark })],
  styleUrl: './catalogue.component.scss',
  templateUrl: './catalogue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogueComponent {
  readonly catalogueDefault = input<'all' | 'professional' | 'personal'>('all');
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly query = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  private readonly defaultKind = computed<'all' | 'professional' | 'personal'>(() => {
    const value = this.catalogueDefault();
    return value === 'professional' ? 'professional' : value === 'personal' ? 'personal' : 'all';
  });
  protected readonly selectors = [
    {
      key: 'kind',
      label: 'Project type',
      choices: [
        { value: 'all', label: 'All projects' },
        { value: 'professional', label: 'Professional' },
        { value: 'personal', label: 'Personal' },
      ],
    },
    {
      key: 'company',
      label: 'Company',
      choices: [{ value: '', label: 'All companies' }, ...companies.map((value) => ({ value, label: value }))],
    },
  ] as const;

  protected readonly filters = computed(() => parseCatalogueFilters(this.query(), this.defaultKind()));
  protected readonly results = computed(() => filterCatalogue(this.filters()));
  protected readonly count = computed(() => this.results().professional.length + this.results().personal.length);
  protected readonly search = signal('');
  protected readonly expanded = signal(false);
  protected readonly modes = ['all', 'any'] as const;
  protected readonly previewSize = 8;
  protected readonly options = computed(() => {
    const filters = this.filters();
    const counts = technologyCounts(filters);
    return technologies
      .map((name) => ({ name, count: counts.get(name) ?? 0, checked: filters.technologies.includes(name) }))
      .filter((option) => option.count || option.checked);
  });
  protected readonly visibleOptions = computed(() => {
    const term = this.search().trim().toLowerCase();
    const preview = !term && !this.expanded();
    const choices = preview
      ? [...this.options()].sort((a, b) => b.count - a.count)
      : this.options().filter(({ name }) => name.toLowerCase().includes(term));
    return choices
      .map((option, index) => ({ ...option, pinned: !option.count || (preview && index >= this.previewSize) }))
      .filter((option) => !option.pinned || option.checked);
  });

  protected update(key: 'kind' | 'company', value: string): void {
    const query = convertToParamMap({ ...this.route.snapshot.queryParams, [key]: value });
    this.navigate(parseCatalogueFilters(query, this.defaultKind()));
  }

  protected toggleTechnology(name: string, focusFallback: Element | null): void {
    if (focusFallback instanceof HTMLElement) focusFallback.focus();
    const selected = this.filters().technologies;
    this.navigate({
      ...this.filters(),
      technologies: selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name],
    });
  }

  protected reset(): void {
    this.search.set('');
    this.expanded.set(false);
    this.navigate({ kind: this.defaultKind(), company: '', technologies: [], match: 'all' });
  }

  protected navigate(filters: CatalogueFilters): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: catalogueQuery(filters, this.defaultKind()),
      queryParamsHandling: 'merge',
      scroll: 'manual',
    });
  }
}
