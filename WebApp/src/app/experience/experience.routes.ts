import { Routes } from '@angular/router';
import { CompanyProfileComponent } from '../shared/components/company-profile/company-profile.component';
import { COMPANIES } from '../shared/data/companies';

export const EXPERIENCE_ROUTES: Routes = [
  { path: '', redirectTo: 'nri-na', pathMatch: 'full' },
  ...Object.values(COMPANIES).map(({ id, name }) => ({
    path: id,
    component: CompanyProfileComponent,
    title: `${name} Experience | Austin Horstman`,
    data: { companyId: id, description: `Austin Horstman’s professional experience at ${name}.` },
  })),
];
