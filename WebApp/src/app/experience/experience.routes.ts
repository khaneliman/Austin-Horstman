import { Routes } from '@angular/router';
import { COMPANIES } from '../shared/data/companies';
import { CompanyProfileComponent } from './company-profile/company-profile.component';

export const EXPERIENCE_ROUTES: Routes = [
  { path: '', redirectTo: 'nri-na', pathMatch: 'full' },
  ...Object.values(COMPANIES).map(({ id, name }) => ({
    path: id,
    component: CompanyProfileComponent,
    title: `${name} Experience`,
    data: { companyId: id, description: `Austin Horstman’s professional experience at ${name}.` },
  })),
];
