import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'host', pathMatch: 'full' },
  { path: 'host', loadComponent: () => import('./features/host/host-dashboard.component').then(m => m.HostDashboardComponent) },
  { path: 'host/partida/:id', loadComponent: () => import('./features/host/host-partida.component').then(m => m.HostPartidaComponent) },
  { path: 'play/:id', loadComponent: () => import('./features/play/play.component').then(m => m.PlayComponent) },
  { path: 'admin/preguntas', loadComponent: () => import('./features/admin/preguntas-admin.component').then(m => m.PreguntasAdminComponent) },
  { path: 'ranking', loadComponent: () => import('./features/ranking/ranking.component').then(m => m.RankingComponent) }
];
