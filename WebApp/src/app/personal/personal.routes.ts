import { Routes } from '@angular/router';

export const PERSONAL_ROUTES: Routes = [
  { path: '', redirectTo: 'about', pathMatch: 'full' },
  {
    path: 'resume',
    loadChildren: () => import('./resume/resume.routes').then((m) => m.RESUME_ROUTES),
  },
  {
    path: 'about',
    title: 'About | Austin Horstman',
    data: { description: 'About Austin Horstman and his software development background.' },
    loadComponent: () => import('./about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'contact',
    title: 'Contact | Austin Horstman',
    data: { description: 'Contact Austin Horstman about software development and collaboration.' },
    loadComponent: () => import('./contact/contact.component').then((m) => m.ContactComponent),
  },
];
