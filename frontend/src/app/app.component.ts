import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, OnDestroy } from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  NavigationEnd
} from '@angular/router';

import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,

  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],

  template: `
    <div class="shell">

      <!-- SIDEBAR -->
      <aside class="sidebar">

        <div class="brand">
          <span class="brand-icon">✿</span>

          <div>
            <b>AgriSense</b>
            <small>SMART FARM MONITORING</small>
          </div>
        </div>

        <div class="nav-label">WORKSPACE</div>

        <a
          routerLink="/"
          routerLinkActive="active"
          [routerLinkActiveOptions]="{exact:true}">
          ▦ <span>Dashboard</span>
        </a>

        <a
          routerLink="/alerts"
          routerLinkActive="active">
          ⚑ <span>Alerts</span>
        </a>

        <a
          routerLink="/audit-logs"
          routerLinkActive="active">
          ◷ <span>Audit Logs</span>
        </a>

<a routerLink="/farms" routerLinkActive="active">
  <span>🌱</span>
  Farms
</a>
<a routerLink="/zones" routerLinkActive="active">
  <span>▦</span>
  Zones
</a>
<a routerLink="/devices" routerLinkActive="active">
  <span>▣</span>
  Devices
</a>
<a routerLink="/analytics" routerLinkActive="active">
  <span>▥</span>
  Analytics
</a>

<a routerLink="/recommendations" routerLinkActive="active">
  <span>✦</span>
  Recommendations
</a>
        <div class="sidebar-bottom">
          <span class="live-dot"></span>
          System interface
        </div>

      </aside>

      <!-- MAIN CONTENT -->
      <main class="main">

        <header class="topbar">

          <div>
            <span class="eyebrow">AGRISENSE PLATFORM</span>
            <h1>Farm overview</h1>
          </div>

          <!-- SIGN OUT -->
          <button
            *ngIf="isLoggedIn"
            class="logout-btn"
            (click)="logout()">
            <span>↪</span>
            Sign out
          </button>

          <!-- SIGN IN -->
          <a
            *ngIf="!isLoggedIn"
            class="login-link"
            routerLink="/login">
            Sign in
          </a>

        </header>

        <router-outlet />

      </main>

    </div>
  `,

  styles: [`

    /* SIGN OUT BUTTON */

    .logout-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 9px;

      padding: 10px 20px;

      background: #fff1f0;
      color: #d94841;

      border: 1px solid #ffd1cc;
      border-radius: 9px;

      font-size: 13px;
      font-weight: 600;

      cursor: pointer;

      transition: all 0.3s ease;
    }

    .logout-btn:hover {
      background: #d94841;
      color: white;
      border-color: #d94841;

      box-shadow: 0 4px 12px rgba(217, 72, 65, 0.2);
      transform: translateY(-2px);
    }

    .logout-btn:active {
      transform: scale(0.96);
    }

    /* SIGN IN LINK */

    .login-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;

      padding: 10px 20px;

      background: #eaf5ed;
      color: #26734d;

      border: 1px solid #cce8d5;
      border-radius: 9px;

      font-size: 13px;
      font-weight: 600;

      text-decoration: none;
      transition: all 0.3s ease;
    }

    .login-link:hover {
      background: #26734d;
      color: white;
    }

    /* MOBILE */

    @media (max-width: 600px) {
      .logout-btn,
      .login-link {
        padding: 9px 14px;
        font-size: 12px;
      }
    }

  `]
})

export class AppComponent implements OnInit, OnDestroy {

  private router = inject(Router);

  private subscription = new Subscription();

  isLoggedIn = false;

  ngOnInit(): void {

    this.updateAuthState();

    this.subscription.add(

      this.router.events.pipe(

        filter(event => event instanceof NavigationEnd)

      ).subscribe(event => {

        this.updateAuthState();

        if (
          event instanceof NavigationEnd &&
          event.urlAfterRedirects === '/'
        ) {

          window.dispatchEvent(
            new Event('dashboard-refresh')
          );

        }

      })

    );

  }

  private updateAuthState(): void {

    this.isLoggedIn =
      !!localStorage.getItem('agrisense_token');

  }

  logout(): void {

    localStorage.removeItem('agrisense_token');

    this.isLoggedIn = false;

    this.router.navigateByUrl('/login');

  }

  ngOnDestroy(): void {

    this.subscription.unsubscribe();

  }

}