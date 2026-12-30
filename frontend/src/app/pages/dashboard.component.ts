
import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  HostListener,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

import { ApiService } from '../core/api.service';
import { EventsService } from '../core/events.service';
import { AlertItem, Sensor } from '../core/models';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="welcome">
      <div>
        <div class="eyebrow">LIVE MONITORING</div>
        <h2>Good day, Farm Manager</h2>
        <p>Monitor sensors, alerts and farm activity in one place.</p>
      </div>
      <div class="live-pill">
        <span class="live-dot"></span> LIVE UPDATES
      </div>
    </section>

    <div class="stats">
      <article class="stat-card">
        <span class="stat-icon green">⌁</span>
        <div class="stat-label">Total sensors</div>
        <strong>{{ sensors.length }}</strong>
        <small>Registered devices</small>
      </article>

      <article class="stat-card">
        <span class="stat-icon orange">⚑</span>
        <div class="stat-label">Open alerts</div>
        <strong>{{ openAlerts }}</strong>
        <small>Require attention</small>
      </article>

      <article class="stat-card">
        <span class="stat-icon blue">◉</span>
        <div class="stat-label">Online sensors</div>
        <strong>{{ onlineSensors }}</strong>
        <small>Currently connected</small>
      </article>

      <article class="stat-card">
        <span class="stat-icon purple">▤</span>
        <div class="stat-label">Total alerts</div>
        <strong>{{ alerts.length }}</strong>
        <small>From active rules</small>
      </article>
    </div>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h3>Sensor status</h3>
          <p>Latest status returned by the API</p>
        </div>
        <button class="outline-btn" (click)="load()">Refresh</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Sensor</th>
              <th>Type</th>
              <th>Status</th>
              <th>Last seen</th>
            </tr>
          </thead>

          <tbody>
            <tr *ngFor="let s of sensors">
              <td>
                <b>{{ s.name }}</b>
                <small>#{{ s.id }} · {{ s.serialNumber || 'No serial' }}</small>
              </td>
              <td>{{ s.type }}</td>
              <td>
                <span class="status" [class.ok]="s.status === 'ONLINE'">
                  {{ s.status }}
                </span>
              </td>
              <td>
                {{ s.lastSeenAt ? (s.lastSeenAt | date:'short') : '—' }}
              </td>
            </tr>

            <tr *ngIf="!sensors.length">
              <td colspan="4" class="empty">
                No sensors loaded. Sign in first if the API requires authentication.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h3>Recent alerts</h3>
          <p>Most recent alert events</p>
        </div>
      </div>

      <div class="alert-list">
        <div class="alert-row" *ngFor="let a of alerts.slice(0, 6)">
          <span class="alert-mark">!</span>

          <div class="alert-copy">
            <b>{{ a.rule?.name || 'Sensor alert' }}</b>
            <small>{{ a.sensor?.name || 'Sensor' }} · {{ a.value }}</small>
          </div>

          <span class="status" [class.warn]="a.status === 'OPEN'">
            {{ a.status }}
          </span>

          <time>{{ a.triggeredAt | date:'short' }}</time>
        </div>

        <div *ngIf="!alerts.length" class="empty">
          No alerts available.
        </div>
      </div>
    </section>

    <p class="error" *ngIf="error">{{ error }}</p>
  `
})
export class DashboardComponent implements OnInit, OnDestroy {

  private api = inject(ApiService);
  private events = inject(EventsService);
  private cdr = inject(ChangeDetectorRef);

  private subs = new Subscription();

  sensors: Sensor[] = [];
  alerts: AlertItem[] = [];
  error = '';

  get openAlerts(): number {
    return this.alerts.filter(a => a.status === 'OPEN').length;
  }

  get onlineSensors(): number {
    return this.sensors.filter(s => s.status === 'ONLINE').length;
  }

  ngOnInit(): void {
    this.load();

    this.events.connect();

    this.subs.add(
      this.events.alertCreated.subscribe(() => this.load())
    );

    this.subs.add(
      this.events.alertUpdated.subscribe(() => this.load())
    );

    this.subs.add(
      this.events.telemetryCreated.subscribe(() => this.loadSensors())
    );
  }

  @HostListener('window:dashboard-refresh')
  onDashboardRefresh(): void {
    console.log('DASHBOARD REFRESH EVENT RECEIVED');
    this.load();
  }

  load(): void {
    console.log('DASHBOARD LOAD STARTED');

    this.api.sensors().subscribe({
      next: data => {
        console.log('SENSORS RECEIVED:', data.length);

        this.sensors = [...data];

        console.log('SENSORS IN COMPONENT:', this.sensors.length);

        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Sensors loading error:', err);
        this.error = 'Could not load sensors.';
        this.cdr.detectChanges();
      }
    });

    this.api.alerts().subscribe({
      next: data => {
        console.log('ALERTS RECEIVED:', data.length);

        this.alerts = [...data];

        console.log('ALERTS IN COMPONENT:', this.alerts.length);

        this.error = '';

        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Alerts loading error:', err);
        this.error = 'Could not load alerts.';
        this.cdr.detectChanges();
      }
    });
  }

  loadSensors(): void {
    this.api.sensors().subscribe({
      next: data => {
        this.sensors = [...data];
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Sensors update error:', err);
      }
    });
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
