import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroChevronRight } from '@ng-icons/heroicons/outline';
import { CompanyInfo } from '../../data/companies';
import { formatDateRange, formatEmploymentDuration } from '../../utils/date.utils';

export function timelineEntries(companies: readonly CompanyInfo[]) {
  const byId = new Map(companies.map((company) => [company.id, company]));

  return companies
    .filter((company) => !company.acquiredBy)
    .sort((a, b) => b.dateStart.localeCompare(a.dateStart))
    .map((company) => ({
      company,
      range: formatDateRange(company.dateStart, company.dateEnd),
      duration: formatEmploymentDuration(company.dateStart, company.dateEnd),
      stages: [...(company.acquisitionChain ?? [])]
        .sort((a, b) => b.dateStart.localeCompare(a.dateStart))
        .map(({ companyId, position, dateStart, dateEnd }) => {
          const employer = byId.get(companyId);
          if (!employer) throw new Error(`Unknown employer: ${companyId}`);
          return { company: employer, position, range: formatDateRange(dateStart, dateEnd) };
        }),
    }));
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

  protected projectCount({ projects }: CompanyInfo): string {
    return `${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`;
  }
}
