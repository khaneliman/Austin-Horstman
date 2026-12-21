import { ChangeDetectionStrategy, Component, computed, type ElementRef, inject, input, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight, heroFlag, heroFolder } from '@ng-icons/heroicons/outline';
import type { CompanyInfo } from '../../../shared/data/companies';
import { GridKeyboardNavDirective } from '../../../shared/directives/grid-keyboard-nav.directive';
import { formatDateRange, formatEmploymentDuration } from '../../../shared/utils/date.utils';

const shortNames = new Map([
  ['skyline', 'Skyline'],
  ['west', 'West'],
  ['bestbuy', 'Best Buy'],
]);

export function timelineEntries(companies: readonly CompanyInfo[]) {
  const byId = new Map(companies.map((company) => [company.id, company]));

  return companies
    .filter((company) => !company.acquiredBy)
    .sort((a, b) => b.dateStart.localeCompare(a.dateStart))
    .map((company) => {
      const stages = company.acquisitionChain ?? [{ ...company, companyId: company.id }];
      const roles = [...stages]
        .sort((a, b) => b.dateStart.localeCompare(a.dateStart))
        .map(({ companyId, position, dateStart, dateEnd }) => {
          const employer = byId.get(companyId);
          if (!employer) throw new Error(`Unknown employer: ${companyId}`);
          return {
            company: employer,
            position,
            range: formatDateRange(dateStart, dateEnd),
            year: dateStart.slice(0, 4),
            label: shortNames.get(companyId) ?? employer.displayName,
          };
        });
      return {
        company,
        range: formatDateRange(company.dateStart, company.dateEnd),
        duration: formatEmploymentDuration(company.dateStart, company.dateEnd),
        roles,
      };
    });
}

@Component({
  selector: 'app-career-timeline',
  templateUrl: './career-timeline.component.html',
  styleUrl: './career-timeline.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NgIcon, GridKeyboardNavDirective],
  providers: [provideIcons({ heroArrowRight, heroFlag, heroFolder })],
})
export class CareerTimelineComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly query = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  private readonly identity = viewChild<ElementRef<HTMLElement>>('identity');

  readonly companies = input.required<readonly CompanyInfo[]>();
  protected readonly entries = computed(() => timelineEntries(this.companies()));
  protected readonly showNextRole = new Date() < new Date('2027-02-01T00:00:00');
  protected readonly roles = computed(() => this.entries().flatMap((entry) => entry.roles));
  protected readonly activeIndex = computed(() => {
    const id = this.query().get('role');
    return Math.max(
      0,
      this.roles().findIndex(({ company }) => company.id === id)
    );
  });
  protected readonly selected = computed(() => this.roles()[this.activeIndex()]);

  protected select(role: string, event: MouseEvent): void {
    // Keyboard clicks have detail 0. Scrolling the panel can hide the focused button behind the sticky nav.
    if (event.detail > 0) this.identity()?.nativeElement.scrollIntoView({ block: 'nearest' });
    if (role === this.selected()?.company.id) return;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { role },
      fragment: 'employment',
      replaceUrl: true,
      scroll: 'manual',
    });
  }
}
