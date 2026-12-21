import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroArrowLeft, heroArrowTopRightOnSquare, heroChevronRight } from '@ng-icons/heroicons/outline';
import { COMPANIES, getCompanyWithTenure } from '../../data/companies';
import { getProjectsForCompany } from '../../data/projects';
import { LogoStylingService } from '../../services/logo-styling.service';
import { useAnchorOffset } from '../../utils/anchor-offset';
import { formatDateRange, formatEmploymentMonth } from '../../utils/date.utils';

function companyById(id: unknown) {
  const company = Object.values(COMPANIES).find((entry) => entry.id === id);
  if (!company) throw new Error(`Unknown employer: ${id}`);
  return company;
}

@Component({
  selector: 'app-company-profile',
  templateUrl: './company-profile.component.html',
  styleUrl: './company-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NgIconComponent],
  providers: [provideIcons({ heroArrowLeft, heroArrowTopRightOnSquare, heroChevronRight })],
})
export class CompanyProfileComponent {
  private readonly id = companyById(inject(ActivatedRoute).snapshot.data['companyId']).id;
  protected readonly company = getCompanyWithTenure(this.id);
  protected readonly projects = getProjectsForCompany(this.id);
  protected readonly logoBackground = inject(LogoStylingService).getLogoBackgroundStyle(this.company.logoBackground);
  protected readonly range = formatDateRange(this.company.dateStart, this.company.dateEnd);
  protected readonly history = this.company.acquisitionChain?.map((entry) => ({
    company: companyById(entry.companyId),
    position: entry.position,
    range: formatDateRange(entry.dateStart, entry.dateEnd),
  }));
  protected readonly successor = this.company.acquiredBy && companyById(this.company.acquiredBy.companyId);
  protected readonly acquisitionDate =
    this.company.acquiredBy && formatEmploymentMonth(this.company.acquiredBy.acquisitionDate);

  constructor() {
    useAnchorOffset();
  }
}
