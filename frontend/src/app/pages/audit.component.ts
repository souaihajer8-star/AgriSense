
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import { ApiService } from '../core/api.service';
import { AuditLog } from '../core/models';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page-intro">
      <div class="eyebrow">SECURITY & TRACEABILITY</div>
      <h2>Audit Logs</h2>
      <p>Track important actions recorded by the platform.</p>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h3>Activity history</h3>
          <p>{{ logs.length }} records</p>
        </div>

        <div style="display: flex; gap: 10px;">
          <button class="outline-btn" (click)="load()">
            Refresh
          </button>

          <button
            class="outline-btn"
            (click)="exportCSV()"
            [disabled]="!logs.length"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Action</th>
              <th>Entity</th>
              <th>Description</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            <tr *ngFor="let l of logs">
              <td>
                <span class="status">{{ l.action }}</span>
              </td>

              <td>
                {{ l.entityType }} #{{ l.entityId ?? '—' }}
              </td>

              <td>
                {{ l.description || '—' }}
              </td>

              <td>
                {{ l.createdAt | date:'medium' }}
              </td>
            </tr>

            <tr *ngIf="!logs.length">
              <td colspan="4" class="empty">
                No audit records found.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <p class="error" *ngIf="error">
      {{ error }}
    </p>
  `
})
export class AuditComponent implements OnInit {

  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  logs: AuditLog[] = [];
  error = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    console.log('AUDIT LOGS LOAD STARTED');

    this.api.auditLogs().subscribe({
      next: data => {
        console.log('AUDIT LOGS RECEIVED:', data.length);

        this.logs = [...data];

        this.error = '';

        this.cdr.detectChanges();
      },

      error: err => {
        console.error('Audit logs loading error:', err);

        this.error = err.status === 401
          ? 'Please sign in first.'
          : 'Unable to load audit logs.';

        this.cdr.detectChanges();
      }
    });
  }

  exportCSV(): void {
    if (!this.logs.length) {
      return;
    }

    const headers = [
      'Action',
      'Entity',
      'Entity ID',
      'Description',
      'Date'
    ];

    const escapeCSV = (value: unknown): string => {
      const text = String(value ?? '');
      return '"' + text.replace(/"/g, '""') + '"';
    };

    const rows = this.logs.map(log => [
      log.action,
      log.entityType,
      log.entityId ?? '',
      log.description ?? '',
      log.createdAt
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map(row => row.map(escapeCSV).join(','))
    ].join('\r\n');

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;
    link.download = 'agrisense-audit-logs.csv';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }
}
