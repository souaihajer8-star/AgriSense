
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { Sensor, Zone } from '../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-intro">
      <div class="eyebrow">DEVICE MANAGEMENT</div>
      <h2>Devices</h2>
      <p>Monitor and manage irrigation sensors across your zones.</p>
    </section>

    <div class="toolbar">
      <div class="counter">
        <strong>{{ sensors.length }}</strong>
        <span>Registered devices</span>
      </div>
      <button class="primary-btn" (click)="openCreate()">+ Add Device</button>
    </div>

    <div class="message success" *ngIf="success">{{ success }}</div>
    <div class="message error" *ngIf="error">{{ error }}</div>

    <section class="panel form-panel" *ngIf="formVisible">
      <div class="panel-head">
        <div>
          <h3>{{ editing ? 'Edit Device' : 'Register New Device' }}</h3>
          <p>Enter the sensor information.</p>
        </div>
        <button class="outline-btn" (click)="closeForm()">Cancel</button>
      </div>

      <form class="device-form" (ngSubmit)="save()">
        <label>
          Device name *
          <input name="name" [(ngModel)]="form.name"
            required minlength="2" maxlength="150"
            placeholder="Example: Soil Sensor 01" />
        </label>

        <label *ngIf="!editing">
          Serial number *
          <input name="serialNumber" [(ngModel)]="form.serialNumber"
            required maxlength="100" placeholder="SN-0001" />
        </label>

        <label>
          Sensor type *
          <select name="type" [(ngModel)]="form.type" required>
            <option value="SOIL_MOISTURE">Soil Moisture</option>
            <option value="AIR_TEMPERATURE">Air Temperature</option>
            <option value="AIR_HUMIDITY">Air Humidity</option>
            <option value="WATER_FLOW">Water Flow</option>
            <option value="RESERVOIR_LEVEL">Reservoir Level</option>
          </select>
        </label>

        <label *ngIf="!editing">
          Zone *
          <select name="zoneId" [(ngModel)]="form.zoneId" required>
            <option [ngValue]="null">Select a zone</option>
            <option *ngFor="let zone of zones" [ngValue]="zone.id">
              {{ zone.name }} — {{ zone.farm?.name || 'Farm' }}
            </option>
          </select>
        </label>

        <div class="form-actions full">
          <button class="primary-btn" type="submit" [disabled]="saving">
            {{ saving ? 'Saving...' : (editing ? 'Save Changes' : 'Register Device') }}
          </button>
          <button type="button" class="outline-btn" (click)="closeForm()">
            Cancel
          </button>
        </div>
      </form>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h3>All Devices</h3>
          <p>Registered sensors and their current status.</p>
        </div>
        <button class="outline-btn" (click)="loadSensors()">Refresh</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Device</th>
              <th>Serial Number</th>
              <th>Type</th>
              <th>Zone</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr *ngFor="let sensor of sensors">
              <td>
                <b>{{ sensor.name }}</b>
                <small>#{{ sensor.id }}</small>
              </td>
              <td>{{ sensor.serialNumber || '—' }}</td>
              <td>{{ typeLabel(sensor.type) }}</td>
              <td>{{ sensor.zone?.name || '—' }}</td>
              <td>
                <span class="status"
                  [class.ok]="sensor.status === 'ONLINE'"
                  [class.warn]="sensor.status !== 'ONLINE'">
                  {{ sensor.status }}
                </span>
              </td>
              <td class="actions">
                <button class="outline-btn" (click)="openEdit(sensor)">Edit</button>
                <button class="delete-btn" (click)="remove(sensor)">Delete</button>
              </td>
            </tr>

            <tr *ngIf="!sensors.length && !loading">
              <td colspan="6" class="empty">No devices found.</td>
            </tr>
            <tr *ngIf="loading">
              <td colspan="6" class="empty">Loading devices...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    .toolbar {
      display:flex; align-items:center; justify-content:space-between;
      margin:18px 0; gap:12px;
    }
    .counter { display:flex; align-items:baseline; gap:9px;
      color:#849087; font-size:12px; }
    .counter strong { color:#245c3a; font:800 25px Manrope,sans-serif; }
    .device-form {
      display:grid; grid-template-columns:repeat(2,minmax(0,1fr));
      gap:17px; padding:22px;
    }
    .device-form label {
      display:grid; gap:8px; color:#536158;
      font-size:12px; font-weight:700;
    }
    .device-form input, .device-form select {
      width:100%; padding:11px; border:1px solid #dce5dd;
      border-radius:8px; font:inherit; color:#26382d; background:#fff;
    }
    .full { grid-column:1/-1; }
    .form-actions { display:flex; gap:10px; align-items:center; }
    .form-actions .primary-btn { margin:0; }
    .actions { display:flex; gap:7px; }
    .delete-btn {
      border:1px solid #f0d7d4; background:#fff; color:#b34b43;
      border-radius:8px; padding:8px 12px; font-size:11px; cursor:pointer;
    }
    .message { margin:12px 0; padding:11px 14px; border-radius:8px; font-size:12px; }
    .success { color:#287348; background:#e6f4e9; }
    .error { color:#b34b43; background:#fff0ee; }
    @media(max-width:650px) {
      .device-form { grid-template-columns:1fr; padding:15px; }
      .full { grid-column:auto; }
      .actions { flex-direction:column; }
    }
  `]
})
export class DevicesComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  sensors: Sensor[] = [];
  zones: Zone[] = [];

  loading = false;
  saving = false;
  formVisible = false;
  editing = false;

  success = '';
  error = '';
  selectedId: number | null = null;

  form = this.emptyForm();

  ngOnInit(): void {
    this.loadSensors();

    this.api.zones().subscribe({
      next: data => {
        this.zones = [...data];
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Could not load zones.';
        this.cdr.detectChanges();
      }
    });
  }

  emptyForm() {
    return {
      name: '',
      serialNumber: '',
      type: 'SOIL_MOISTURE',
      zoneId: null as number | null
    };
  }

  typeLabel(type: string): string {
    const labels: Record<string, string> = {
      SOIL_MOISTURE: 'Soil Moisture',
      AIR_TEMPERATURE: 'Air Temperature',
      AIR_HUMIDITY: 'Air Humidity',
      WATER_FLOW: 'Water Flow',
      RESERVOIR_LEVEL: 'Reservoir Level'
    };
    return labels[type] || type;
  }

  loadSensors(): void {
    this.loading = true;
    this.error = '';

    this.api.sensors().subscribe({
      next: data => {
        this.sensors = [...data];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Could not load devices.';
        this.cdr.detectChanges();
      }
    });
  }

  openCreate(): void {
    this.form = this.emptyForm();
    this.selectedId = null;
    this.editing = false;
    this.formVisible = true;
    this.success = '';
    this.error = '';
  }

  openEdit(sensor: Sensor): void {
    this.form = {
      name: sensor.name,
      serialNumber: sensor.serialNumber || '',
      type: sensor.type,
      zoneId: sensor.zone?.id ?? null
    };

    this.selectedId = sensor.id;
    this.editing = true;
    this.formVisible = true;
    this.success = '';
    this.error = '';
  }

  closeForm(): void {
    this.formVisible = false;
    this.selectedId = null;
  }

  save(): void {
    this.error = '';
    this.success = '';

    if (!this.form.name.trim()) {
      this.error = 'Device name is required.';
      return;
    }

    if (!this.editing && (!this.form.serialNumber.trim() || this.form.zoneId === null)) {
      this.error = 'Serial number and zone are required.';
      return;
    }

    this.saving = true;

    if (this.editing && this.selectedId !== null) {
      this.api.updateSensor(this.selectedId, {
        name: this.form.name.trim(),
        type: this.form.type
      }).subscribe({
        next: () => {
          this.saving = false;
          this.formVisible = false;
          this.success = 'Device updated successfully.';
          this.loadSensors();
          this.cdr.detectChanges();
        },
        error: err => this.handleError(err)
      });
    } else {
      this.api.createSensor({
        name: this.form.name.trim(),
        serialNumber: this.form.serialNumber.trim(),
        type: this.form.type,
        zoneId: this.form.zoneId!
      }).subscribe({
        next: () => {
          this.saving = false;
          this.formVisible = false;
          this.success = 'Device registered successfully.';
          this.loadSensors();
          this.cdr.detectChanges();
        },
        error: err => this.handleError(err)
      });
    }
  }

  remove(sensor: Sensor): void {
    if (!window.confirm(`Delete device "${sensor.name}"?`)) return;

    this.api.deleteSensor(sensor.id).subscribe({
      next: () => {
        this.success = 'Device deleted successfully.';
        this.loadSensors();
      },
      error: err => {
        this.error = err.error?.message || 'Could not delete device.';
        this.cdr.detectChanges();
      }
    });
  }

  private handleError(err: any): void {
    this.saving = false;
    this.error = err.error?.message || 'An error occurred. Please try again.';
    this.cdr.detectChanges();
  }
}
