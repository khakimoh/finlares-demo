import { Routes } from '@angular/router';

/** Four lazily loaded pages. Assets have no routes of their own: details open in a dialog via `?asset=`. */
export const routes: Routes = [
  { path: '', title: 'FinLARES | هوش مالی، تصمیم‌گیری مبتنی بر شواهد', loadComponent: () => import('./features/home/home-page') },
  { path: 'about', title: 'FinLARES | درباره ما', loadComponent: () => import('./features/about/about-page') },
  { path: 'outputs', title: 'FinLARES | خروجی مدل‌ها', loadComponent: () => import('./features/model-outputs/model-outputs-page') },
  { path: 'contact', title: 'FinLARES | تماس با ما', loadComponent: () => import('./features/contact/contact-page') },
  { path: '**', title: 'FinLARES | صفحه پیدا نشد', loadComponent: () => import('./layout/not-found/not-found') },
];
