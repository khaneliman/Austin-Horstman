import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroChevronRight } from '@ng-icons/heroicons/outline';
import { CompanyInfo } from '../../data/companies';
import { calculateYearsBetweenDates, formatDateRange } from '../../utils/date.utils';

// dateStart covers continuous employment. Each row starts at the acquisition instead.
function effectiveStartDate(company: CompanyInfo): string {
  const chain = company.acquisitionChain ?? [];
  const self = chain.find((entry) => entry.companyId === company.id);
  if (self) return self.dateStart;

  return chain.reduce((start, { dateEnd }) => (dateEnd && dateEnd > start ? dateEnd : start), company.dateStart);
}

export function timelineEntries(companies: readonly CompanyInfo[]) {
  return companies
    .map((company) => {
      const start = effectiveStartDate(company);
      return {
        company,
        start,
        range: formatDateRange(start, company.dateEnd),
        years: calculateYearsBetweenDates(start, company.dateEnd),
      };
    })
    .sort((a, b) => b.start.localeCompare(a.start));
}

@Component({
  selector: 'app-career-timeline',
  templateUrl: './career-timeline.component.html',
  styleUrl: './career-timeline.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NgIconComponent],
  providers: [provideIcons({ heroChevronRight })],
})
export class CareerTimelineComponent {
  readonly companies = input.required<readonly CompanyInfo[]>();
  readonly entries = computed(() => timelineEntries(this.companies()));
  protected readonly showNextRole = new Date() < new Date('2027-02-01T00:00:00');
}
