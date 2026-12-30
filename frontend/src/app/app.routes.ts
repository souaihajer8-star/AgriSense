import { Routes } from '@angular/router';

import { DashboardComponent } from './pages/dashboard.component';
import { AlertsComponent } from './pages/alerts.component';
import { AuditComponent } from './pages/audit.component';
import { LoginComponent } from './pages/login.component';

import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    canActivate: [authGuard]
  },
  {
    path: 'alerts',
    component: AlertsComponent,
    canActivate: [authGuard]
  },
  {
    path: 'audit-logs',
    component: AuditComponent,
    canActivate: [authGuard]
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: '**',
    redirectTo: ''
  }
];