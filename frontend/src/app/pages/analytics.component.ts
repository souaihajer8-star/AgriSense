
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';
import { Subject, timer } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { ChangeDetectorRef } from '@angular/core';
@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-intro">
      <div>
        <h1>Analytics</h1>
        <p>Monitoring and analysis of irrigation sensor readings.</p>
        <small>Auto-refresh every 5 seconds</small>
      </div>
      <button class="primary-btn" (click)="exportCSV()"
        [disabled]="readings.length === 0">
        Export CSV
      </button>
    </div>

    <div *ngIf="error" class="error">{{ error }}</div>
    <div *ngIf="loading" class="empty">Loading analytics...</div>

    <div class="stats" *ngIf="!loading">
      <div class="stat-card">
        <span>Total readings</span>
        <strong>{{ readings.length }}</strong>
      </div>
      <div class="stat-card">
        <span>Monitored sensors</span>
        <strong>{{ sensorCount }}</strong>
      </div>
      <div class="stat-card">
        <span>Soil moisture readings</span>
        <strong>{{ soilCount }}</strong>
      </div>
      <div class="stat-card">
        <span>Average value</span>
        <strong>{{ averageValue | number:'1.1-2' }}</strong>
      </div>
    </div>

    <section class="panel">
      <div class="panel-head">
        <h2>Recent telemetry readings</h2>
        <span>{{ readings.length }} records</span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Sensor</th>
              <th>Type</th>
              <th>Zone</th>
              <th>Farm</th>
              <th>Value</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of readings">
              <td>{{ item.recordedAt | date:'short' }}</td>
              <td>{{ item.sensor?.name || 'Unknown' }}</td>
              <td>{{ item.sensor?.type || '—' }}</td>
              <td>{{ item.sensor?.zone?.name || '—' }}</td>
              <td>{{ item.sensor?.zone?.farm?.name || '—' }}</td>
              <td>{{ item.value }}</td>
              <td>{{ item.unit }}</td>
            </tr>
            <tr *ngIf="readings.length === 0 && !loading">
              <td colspan="7" class="empty">
                No telemetry readings available.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    .page-intro {
      display:flex; justify-content:space-between;
      align-items:center; gap:16px; margin-bottom:24px;
    }
    h1 { margin:0 0 6px; }
    .page-intro p { margin:0; color:#718078; }
    .page-intro small { color:#718078; }
    .stats {
      display:grid;
      grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
      gap:16px; margin-bottom:22px;
    }
    .stat-card {
      background:white; padding:20px; border-radius:14px;
      border:1px solid #e6ece7; display:flex;
      flex-direction:column; gap:12px;
    }
    .stat-card span { color:#718078; font-size:14px; }
    .stat-card strong { font-size:26px; color:#173c2b; }
    .panel { background:white; padding:20px; border-radius:14px; }
    .panel-head {
      display:flex; justify-content:space-between;
      align-items:center; margin-bottom:16px;
    }
    .panel-head h2 { margin:0; font-size:18px; }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; }
    th,td {
      padding:12px; text-align:left;
      border-bottom:1px solid #edf0ed; white-space:nowrap;
    }
    th { color:#718078; font-size:13px; }
    .primary-btn {
      background:#173c2b; color:white; border:0;
      border-radius:8px; padding:11px 16px; cursor:pointer;
    }
    .primary-btn:disabled { opacity:.5; cursor:not-allowed; }
    .empty { padding:20px; text-align:center; color:#718078; }
    .error { color:#b42318; margin-bottom:15px; }
    @media(max-width:600px) {
      .page-intro { align-items:flex-start; flex-direction:column; }
    }
  `]
})
export class AnalyticsComponent implements OnInit, OnDestroy {
  readings: any[] = [];
  loading = true;
  error = '';

  private destroy$ = new Subject<void>();
  private firstLoad = true;

 constructor(
  private api: ApiService,
  private cdr: ChangeDetectorRef
) {}

  ngOnInit() {
    timer(0, 5000).pipe(
      switchMap(() => this.api.telemetry()),
      takeUntil(this.destroy$)
    ).subscribe({
      next: (data: any[]) => {
        this.readings = data || [];
        this.loading = false;
        this.error = '';
        this.cdr.detectChanges();
        this.firstLoad = false;
      },
      error: () => {
        this.error = 'Unable to load telemetry analytics.';
        this.loading = false;
        this.firstLoad = false;
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get sensorCount(): number {
    return new Set(
      this.readings.map(r => r.sensor?.id).filter(Boolean)
    ).size;
  }

  get soilCount(): number {
    return this.readings.filter(
      r => r.sensor?.type === 'SOIL_MOISTURE'
    ).length;
  }

  get averageValue(): number {
    if (!this.readings.length) return 0;

    const total = this.readings.reduce(
      (sum, r) => sum + Number(r.value || 0), 0
    );

    return total / this.readings.length;
  }

  exportCSV() {
    if (!this.readings.length) return;

    const headers = [
      'Date', 'Sensor', 'Sensor Type',
      'Zone', 'Farm', 'Value', 'Unit'
    ];

    const rows = this.readings.map(r => [
      r.recordedAt,
      r.sensor?.name || '',
      r.sensor?.type || '',
      r.sensor?.zone?.name || '',
      r.sensor?.zone?.farm?.name || '',
      r.value,
      r.unit
    ]);

    const escape = (value: any) =>
      `"${String(value ?? '').replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
      .map(row => row.map(escape).join(','))
      .join('\r\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'agrisense-analytics.csv';
    link.click();

    URL.revokeObjectURL(url);
  }
}
