import { COMPANIES, type CompanyId } from '../../../shared/data/companies';

export interface ProjectNavItem {
  readonly name: string;
  readonly route: string;
  readonly isActive: boolean;
}

/** Generate sibling project navigation items for a company from COMPANIES. */
export function getProjectNavigationItems(companyKey: CompanyId | string, activeRoute?: string): ProjectNavItem[] {
  const company = Object.hasOwn(COMPANIES, companyKey) ? COMPANIES[companyKey as CompanyId] : undefined;
  if (!company?.projects) return [];

  const baseRoute = company.projectsRoute;
  const path = activeRoute?.split(/[?#]/, 1)[0];

  return company.projects.map((project) => ({
    name: project.name,
    route: `${baseRoute}/${project.route}`,
    isActive: `${baseRoute}/${project.route}` === path,
  }));
}
