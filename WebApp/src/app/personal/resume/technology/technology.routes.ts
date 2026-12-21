import { Routes } from '@angular/router';

export const TECHNOLOGY_ROUTES: Routes = [
  {
    path: '',
    title: 'Technology',
    data: { description: 'Technologies used by Austin Horstman.' },
    loadComponent: () => import('./technology.component').then((m) => m.TechnologyComponent),
  },
  {
    path: 'csharp',
    title: 'C#',
    data: { description: 'Austin Horstman’s C# development experience.' },
    loadComponent: () => import('./csharp/csharp.component').then((m) => m.CsharpComponent),
  },
];
