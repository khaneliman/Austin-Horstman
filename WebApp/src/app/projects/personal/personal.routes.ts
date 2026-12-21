import { Routes } from '@angular/router';
import { PERSONAL_CASE_STUDY_SLUGS } from '../../shared/data/personal-project-meta';
import { personalCaseStudyRoute } from './personal-case-study';

export const PERSONAL_PROJECTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Personal Projects | Austin Horstman',
    data: {
      catalogueDefault: 'personal',
      description: 'Explore Austin Horstman’s personal projects and open source contributions.',
    },
    loadComponent: () => import('../catalogue/catalogue.component').then((m) => m.CatalogueComponent),
  },
  ...PERSONAL_CASE_STUDY_SLUGS.map(personalCaseStudyRoute),
];
