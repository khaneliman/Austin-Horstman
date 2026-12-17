import { Injectable } from '@angular/core';
import { COMPANIES } from '../data/companies';

@Injectable({
  providedIn: 'root',
})
export class ProjectNavigationService {
  /**
   * Dynamically generates navigation items for a company based on the projects
   * defined in the COMPANIES data structure
   */
  getNavigationItems(companyKey: string, activeRoute?: string) {
    const company = COMPANIES[companyKey as keyof typeof COMPANIES];
    if (!company?.projects) return [];

    const baseRoute = company.projectsRoute;
    const path = activeRoute?.split(/[?#]/, 1)[0];

    return company.projects.map((project) => ({
      name: project.name,
      route: `${baseRoute}/${project.route}`,
      isActive: `${baseRoute}/${project.route}` === path,
    }));
  }
}
