import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowLeft, heroArrowTopRightOnSquare, heroChevronRight } from '@ng-icons/heroicons/outline';
import { COMPANIES, getCompanyWithTenure } from '../../shared/data/companies';
import { getProjectsForCompany } from '../../shared/data/projects';
import { useAnchorOffset } from '../../shared/utils/anchor-offset';
import { formatDateRange, formatEmploymentMonth } from '../../shared/utils/date.utils';
import { getLogoBackgroundStyle } from './logo-background';

function companyById(id: unknown) {
  const company = Object.values(COMPANIES).find((entry) => entry.id === id);
  if (!company) throw new Error(`Unknown employer: ${String(id)}`);
  return company;
}

@Component({
  selector: 'app-company-profile',
  templateUrl: './company-profile.component.html',
  styleUrl: './company-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, RouterLink, NgIcon],
  providers: [provideIcons({ heroArrowLeft, heroArrowTopRightOnSquare, heroChevronRight })],
})
export class CompanyProfileComponent {
  readonly companyId = input.required<string>();

  private readonly id = computed(() => companyById(this.companyId()).id);
  protected readonly company = computed(() => getCompanyWithTenure(this.id()));
  protected readonly projects = computed(() => getProjectsForCompany(this.id()));
  protected readonly logoBackground = computed(() => getLogoBackgroundStyle(this.company().logoBackground));
  protected readonly range = computed(() => formatDateRange(this.company().dateStart, this.company().dateEnd));
  protected readonly history = computed(() =>
    this.company().acquisitionChain?.map((entry) => ({
      company: companyById(entry.companyId),
      position: entry.position,
      range: formatDateRange(entry.dateStart, entry.dateEnd),
    }))
  );
  protected readonly successor = computed(() => {
    const acquiredBy = this.company().acquiredBy;
    return acquiredBy && companyById(acquiredBy.companyId);
  });
  protected readonly acquisitionDate = computed(() => {
    const acquiredBy = this.company().acquiredBy;
    return acquiredBy && formatEmploymentMonth(acquiredBy.acquisitionDate);
  });

  constructor() {
    useAnchorOffset();
  }
}
