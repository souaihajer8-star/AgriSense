
import { Routes } from '@angular/router';

import { DevicesComponent } from './pages/devices.component';
import { DashboardComponent } from './pages/dashboard.component';
import { AlertsComponent } from './pages/alerts.component';
import { AuditComponent } from './pages/audit.component';
import { LoginComponent } from './pages/login.component';
import { FarmsComponent } from './pages/farms.component';
import { ZonesComponent } from './pages/zones.component';
import { AnalyticsComponent } from './pages/analytics.component';
import { RecommendationsComponent } from './pages/recommendations.component';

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
    path: 'farms',
    component: FarmsComponent,
    canActivate: [authGuard]
  },
  {
    path: 'zones',
    component: ZonesComponent,
    canActivate: [authGuard]
  },
  {
    path: 'devices',
    component: DevicesComponent,
    canActivate: [authGuard]
  },
  {
    path: 'analytics',
    component: AnalyticsComponent,
    canActivate: [authGuard]
  },
  {
    path: 'recommendations',
    component: RecommendationsComponent,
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
