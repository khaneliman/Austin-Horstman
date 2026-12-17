import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  heroArrowPath,
  heroArrowRight,
  heroArrowUpRight,
  heroChevronRight,
  heroCodeBracket,
  heroDocumentText,
  heroSquare3Stack3d,
} from '@ng-icons/heroicons/outline';
import {
  CatalogueFilters,
  catalogueQuery,
  companies,
  filterCatalogue,
  parseCatalogueFilters,
  technologies,
} from './catalogue';

@Component({
  selector: 'app-project-catalogue',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ heroArrowPath, heroArrowRight, heroArrowUpRight, heroChevronRight })],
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
  protected readonly glyphs = [heroArrowPath, heroSquare3Stack3d, heroCodeBracket, heroDocumentText];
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
  protected readonly filters = computed(() => {
    const query = new URLSearchParams();
    for (const { key } of this.selectors) {
      const value = this.query().get(key);
      if (value !== null) query.set(key, value);
    }
    return parseCatalogueFilters(query, this.defaultKind);
  });
  protected readonly results = computed(() => filterCatalogue(this.filters()));
  protected readonly count = computed(() => this.results().professional.length + this.results().personal.length);
  protected update(key: keyof CatalogueFilters, event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries({ ...this.filters(), [key]: event.target.value }))
      query.set(name, value);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: catalogueQuery(parseCatalogueFilters(query, this.defaultKind), this.defaultKind),
      queryParamsHandling: 'merge',
    });
  }
  protected reset(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { kind: null, company: null, technology: null },
      queryParamsHandling: 'merge',
    });
  }
}
