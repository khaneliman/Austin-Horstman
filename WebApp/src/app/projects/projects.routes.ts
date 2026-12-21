import { Routes } from '@angular/router';

export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Projects | Austin Horstman',
    data: {
      catalogueDefault: 'all',
      description: 'Explore Austin Horstman’s professional and personal software projects.',
    },
    loadComponent: () => import('./catalogue/catalogue.component').then((m) => m.CatalogueComponent),
  },
  {
    path: 'professional',
    loadChildren: () => import('./professional/professional.routes').then((m) => m.PROFESSIONAL_ROUTES),
  },
  {
    path: 'personal',
    loadChildren: () => import('./personal/personal.routes').then((m) => m.PERSONAL_PROJECTS_ROUTES),
  },
];
