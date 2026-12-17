import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowPath, heroArrowRight, heroArrowUpRight } from '@ng-icons/heroicons/outline';
import {
  CatalogueFilters,
  catalogueQuery,
  companies,
  filterCatalogue,
  parseCatalogueFilters,
  technologies,
} from './catalogue';
import { ProjectListComponent } from './project-list.component';

@Component({
  selector: 'app-project-catalogue',
  imports: [RouterLink, NgIcon, ProjectListComponent],
  providers: [provideIcons({ heroArrowPath, heroArrowRight, heroArrowUpRight })],
  styleUrl: './catalogue.component.scss',
  templateUrl: './catalogue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogueComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly query = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  private readonly defaultKind =
    this.route.snapshot.data['catalogueDefault'] === 'professional'
      ? 'professional'
      : this.route.snapshot.data['catalogueDefault'] === 'personal'
        ? 'personal'
        : 'all';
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
    {
      key: 'technology',
      label: 'Technology',
      choices: [{ value: '', label: 'All technologies' }, ...technologies.map((value) => ({ value, label: value }))],
    },
  ] as const;

  protected readonly filters = computed(() => parseCatalogueFilters(this.query(), this.defaultKind));
  protected readonly results = computed(() => filterCatalogue(this.filters()));
  protected readonly count = computed(() => this.results().professional.length + this.results().personal.length);

  protected update(key: keyof CatalogueFilters, value: string): void {
    const query = new URLSearchParams({ ...this.filters(), [key]: value });
    this.navigate(parseCatalogueFilters(query, this.defaultKind));
  }

  protected reset(): void {
    this.navigate({ kind: this.defaultKind, company: '', technology: '' });
  }

  private navigate(filters: CatalogueFilters): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: catalogueQuery(filters, this.defaultKind),
      queryParamsHandling: 'merge',
    });
  }
}
