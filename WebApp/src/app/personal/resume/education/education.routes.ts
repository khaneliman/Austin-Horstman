import { Routes } from '@angular/router';
import { FoxvalleyComponent } from './foxvalley/foxvalley.component';

export const EDUCATION_ROUTES: Routes = [
  { path: '', redirectTo: 'foxvalley', pathMatch: 'full' },
  {
    path: 'foxvalley',
    title: 'Fox Valley Technical College | Austin Horstman',
    data: { description: 'Austin Horstman’s education at Fox Valley Technical College.' },
    component: FoxvalleyComponent,
  },
  { path: '**', redirectTo: 'foxvalley' },
];
