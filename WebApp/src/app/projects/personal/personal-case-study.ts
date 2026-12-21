import { Route } from '@angular/router';
import { PERSONAL_PROJECT_META, PersonalCaseStudySlug } from '../../shared/data/personal-project-meta';

/** A lazily loaded personal case study page rendered from PERSONAL_CASE_STUDIES. */
export function personalCaseStudyRoute(slug: PersonalCaseStudySlug): Route {
  const meta = PERSONAL_PROJECT_META[slug];
  return {
    path: slug,
    title: `${meta.routeTitle} | Austin Horstman`,
    data: { study: slug, description: meta.routeDescription },
    loadComponent: () => import('./personal-case-study.component').then((m) => m.PersonalCaseStudyComponent),
  };
}
