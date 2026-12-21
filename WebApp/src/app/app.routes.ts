import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { HOME_METADATA } from './shared/services/route-metadata';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: HOME_METADATA.title,
    data: { description: HOME_METADATA.description },
    component: HomeComponent,
  },
  { path: 'home', redirectTo: '', pathMatch: 'full' },
  { path: 'index.html', redirectTo: '', pathMatch: 'full' },
  {
    path: 'now',
    title: 'Now | Austin Horstman',
    data: {
      description:
        'Explore Austin Horstman’s open source contributions in Orbit. Browse merged pull requests by repository and year, then see what he’s working on now.',
    },
    loadComponent: () => import('./now/now.component').then((m) => m.NowComponent),
  },
  {
    path: 'personal',
    loadChildren: () => import('./personal/personal.routes').then((m) => m.PERSONAL_ROUTES),
  },
  {
    path: 'projects',
    loadChildren: () => import('./projects/projects.routes').then((m) => m.PROJECTS_ROUTES),
  },
  {
    path: 'experience',
    loadChildren: () => import('./experience/experience.routes').then((m) => m.EXPERIENCE_ROUTES),
  },
  {
    path: '**',
    title: 'Page not found | Austin Horstman',
    data: { description: 'Search Austin Horstman’s portfolio or browse his projects and résumé.', robots: 'noindex' },
    loadComponent: () => import('./not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
