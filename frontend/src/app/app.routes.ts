import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'playground', pathMatch: 'full' },
  {
    path: 'playground',
    loadComponent: () => import('./features/playground/playground.component').then((m) => m.PlaygroundComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent)
  },
  {
    path: 'config',
    loadComponent: () => import('./features/config/config.component').then((m) => m.ConfigComponent)
  },
  {
    path: 'agents',
    loadComponent: () => import('./features/agents/agents.component').then((m) => m.AgentsComponent)
  },
  { path: '**', redirectTo: 'playground' }
];
