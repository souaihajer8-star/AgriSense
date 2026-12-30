
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { Zone, Farm } from '../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-intro">
      <div class="eyebrow">ZONE MANAGEMENT</div>
      <h2>Zones</h2>
      <p>Manage agricultural zones and connect them to your farms.</p>
    </section>

    <div class="toolbar">
      <div class="counter">
        <strong>{{ zones.length }}</strong>
        <span>Registered zones</span>
      </div>
      <button class="primary-btn" (click)="openCreate()">+ Add Zone</button>
    </div>

    <div class="message success" *ngIf="success">{{ success }}</div>
    <div class="message error" *ngIf="error">{{ error }}</div>

    <section class="panel form-panel" *ngIf="formVisible">
      <div class="panel-head">
        <div>
          <h3>{{ editing ? 'Edit Zone' : 'Create New Zone' }}</h3>
          <p>Enter the zone information.</p>
        </div>
        <button class="outline-btn" (click)="closeForm()">Cancel</button>
      </div>

      <form class="zone-form" (ngSubmit)="save()">
        <label>
          Zone name *
          <input name="name" [(ngModel)]="form.name"
            required minlength="2" maxlength="150"
            placeholder="Example: Greenhouse A" />
        </label>

        <label>
          Farm *
          <select name="farmId" [(ngModel)]="form.farmId" required>
            <option [ngValue]="null">Select a farm</option>
            <option *ngFor="let farm of farms" [ngValue]="farm.id">
              {{ farm.name }}
            </option>
          </select>
        </label>

        <label>
          Crop type
          <input name="cropType" [(ngModel)]="form.cropType"
            placeholder="Example: Tomatoes" />
        </label>

        <label>
          Area (m²)
          <input name="area" type="number" min="0"
            [(ngModel)]="form.area" placeholder="Example: 500" />
        </label>

        <label class="full">
          Description
          <textarea name="description"
            [(ngModel)]="form.description" rows="3"
            placeholder="Zone description"></textarea>
        </label>

        <label class="full checkbox-label" *ngIf="editing">
          <input type="checkbox" name="isActive"
            [(ngModel)]="form.isActive" />
          Zone is active
        </label>

        <div class="form-actions full">
          <button class="primary-btn" type="submit" [disabled]="saving">
            {{ saving ? 'Saving...' : (editing ? 'Save Changes' : 'Create Zone') }}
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
          <h3>All Zones</h3>
          <p>Zones registered in your organization.</p>
        </div>
        <button class="outline-btn" (click)="loadZones()">Refresh</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Zone</th>
              <th>Farm</th>
              <th>Crop Type</th>
              <th>Area</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let zone of zones">
              <td><b>{{ zone.name }}</b><small>#{{ zone.id }}</small></td>
              <td>{{ zone.farm?.name || '—' }}</td>
              <td>{{ zone.cropType || '—' }}</td>
              <td>{{ zone.area != null ? zone.area + ' m²' : '—' }}</td>
              <td>
                <span class="status"
                  [class.ok]="zone.isActive"
                  [class.warn]="!zone.isActive">
                  {{ zone.isActive ? 'ACTIVE' : 'INACTIVE' }}
                </span>
              </td>
              <td class="actions">
                <button class="outline-btn" (click)="openEdit(zone)">Edit</button>
                <button class="delete-btn" (click)="remove(zone)">Delete</button>
              </td>
            </tr>

            <tr *ngIf="!zones.length && !loading">
              <td colspan="6" class="empty">No zones found. Create your first zone.</td>
            </tr>
            <tr *ngIf="loading">
              <td colspan="6" class="empty">Loading zones...</td>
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
    .zone-form {
      display:grid; grid-template-columns:repeat(2,minmax(0,1fr));
      gap:17px; padding:22px;
    }
    .zone-form label {
      display:grid; gap:8px; color:#536158;
      font-size:12px; font-weight:700;
    }
    .zone-form input, .zone-form select, .zone-form textarea {
      width:100%; padding:11px; border:1px solid #dce5dd;
      border-radius:8px; font:inherit; color:#26382d; background:#fff;
    }
    .zone-form textarea { resize:vertical; }
    .full { grid-column:1/-1; }
    .checkbox-label { display:flex !important; align-items:center; gap:9px !important; }
    .checkbox-label input { width:auto; }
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
      .zone-form { grid-template-columns:1fr; padding:15px; }
      .full { grid-column:auto; }
      .actions { flex-direction:column; }
    }
  `]
})
export class ZonesComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  zones: Zone[] = [];
  farms: Farm[] = [];

  loading = false;
  saving = false;
  formVisible = false;
  editing = false;

  success = '';
  error = '';
  selectedId: number | null = null;

  form = this.emptyForm();

  ngOnInit(): void {
    this.loadZones();

    this.api.farms().subscribe({
      next: data => {
        this.farms = [...data];
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Could not load farms.';
        this.cdr.detectChanges();
      }
    });
  }

  emptyForm() {
    return {
      name: '',
      farmId: null as number | null,
      cropType: '',
      description: '',
      area: null as number | null,
      isActive: true
    };
  }

  loadZones(): void {
    this.loading = true;
    this.error = '';

    this.api.zones().subscribe({
      next: data => {
        this.zones = [...data];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Could not load zones.';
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

  openEdit(zone: Zone): void {
    this.form = {
      name: zone.name,
      farmId: zone.farm?.id ?? null,
      cropType: zone.cropType || '',
      description: zone.description || '',
      area: zone.area == null ? null : Number(zone.area),
      isActive: zone.isActive
    };

    this.selectedId = zone.id;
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
      this.error = 'Zone name is required.';
      return;
    }

    if (!this.editing && this.form.farmId === null) {
      this.error = 'Please select a farm.';
      return;
    }

    this.saving = true;

    const common = {
      name: this.form.name.trim(),
      cropType: this.form.cropType.trim(),
      description: this.form.description.trim()
    };

    if (this.editing && this.selectedId !== null) {
      this.api.updateZone(this.selectedId, {
        ...common,
        area: this.form.area ?? undefined,
        isActive: this.form.isActive
      }).subscribe({
        next: () => {
          this.saving = false;
          this.formVisible = false;
          this.success = 'Zone updated successfully.';
          this.loadZones();
          this.cdr.detectChanges();
        },
        error: err => this.handleError(err)
      });
    } else {
      this.api.createZone({
        ...common,
        farmId: this.form.farmId!,
        area: this.form.area ?? undefined
      }).subscribe({
        next: () => {
          this.saving = false;
          this.formVisible = false;
          this.success = 'Zone created successfully.';
          this.loadZones();
          this.cdr.detectChanges();
        },
        error: err => this.handleError(err)
      });
    }
  }

  remove(zone: Zone): void {
    if (!window.confirm(`Delete zone "${zone.name}"?`)) return;

    this.api.deleteZone(zone.id).subscribe({
      next: () => {
        this.success = 'Zone deleted successfully.';
        this.loadZones();
      },
      error: err => {
        this.error = err.error?.message || 'Could not delete zone.';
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
