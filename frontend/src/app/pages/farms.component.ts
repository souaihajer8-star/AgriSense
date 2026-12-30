import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { Farm, Organization } from '../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-intro">
      <div class="eyebrow">FARM MANAGEMENT</div>
      <h2>Farms</h2>
      <p>Manage your farms and their organization details.</p>
    </section>

    <div class="toolbar">
      <div class="counter">
        <strong>{{ farms.length }}</strong>
        <span>Registered farms</span>
      </div>
      <button class="primary-btn add-btn" (click)="openCreate()">
        + Add Farm
      </button>
    </div>

    <div class="message success" *ngIf="success">{{ success }}</div>
    <div class="message error" *ngIf="error">{{ error }}</div>

    <section class="panel form-panel" *ngIf="formVisible">
      <div class="panel-head">
        <div>
          <h3>{{ editing ? 'Edit Farm' : 'Create New Farm' }}</h3>
          <p>Enter the farm information below.</p>
        </div>
        <button class="outline-btn" (click)="closeForm()">Cancel</button>
      </div>

      <form class="farm-form" (ngSubmit)="save()">
        <label>
          Farm name *
          <input
            name="name"
            [(ngModel)]="form.name"
            required
            minlength="2"
            maxlength="150"
            placeholder="Example: North Farm"
          />
        </label>

        <label>
          Location
          <input
            name="location"
            [(ngModel)]="form.location"
            maxlength="255"
            placeholder="Farm location"
          />
        </label>

        <label class="full">
          Description
          <textarea
            name="description"
            [(ngModel)]="form.description"
            placeholder="Farm description"
            rows="3"
          ></textarea>
        </label>

        <label class="full" *ngIf="!editing && organizations.length">
          Organization *
          <select
            name="organizationId"
            [(ngModel)]="form.organizationId"
            required
          >
            <option [ngValue]="null">Select an organization</option>
            <option
              *ngFor="let org of organizations"
              [ngValue]="org.id"
            >
              {{ org.name }}
            </option>
          </select>
        </label>

        <label class="full checkbox-label" *ngIf="editing">
          <input
            type="checkbox"
            name="isActive"
            [(ngModel)]="form.isActive"
          />
          Farm is active
        </label>

        <div class="form-actions full">
          <button
            class="primary-btn"
            type="submit"
            [disabled]="saving"
          >
            {{ saving ? 'Saving...' : (editing ? 'Save Changes' : 'Create Farm') }}
          </button>
          <button
            type="button"
            class="outline-btn"
            (click)="closeForm()"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h3>All Farms</h3>
          <p>Farms available in your organization.</p>
        </div>
        <button class="outline-btn" (click)="loadFarms()">Refresh</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Farm</th>
              <th>Location</th>
              <th>Organization</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr *ngFor="let farm of farms">
              <td>
                <b>{{ farm.name }}</b>
                <small>#{{ farm.id }}</small>
              </td>
              <td>{{ farm.location || '—' }}</td>
              <td>{{ farm.organization?.name || '—' }}</td>
              <td>
                <span
                  class="status"
                  [class.ok]="farm.isActive"
                  [class.warn]="!farm.isActive"
                >
                  {{ farm.isActive ? 'ACTIVE' : 'INACTIVE' }}
                </span>
              </td>
              <td class="actions">
                <button class="outline-btn" (click)="openEdit(farm)">
                  Edit
                </button>
                <button class="delete-btn" (click)="remove(farm)">
                  Delete
                </button>
              </td>
            </tr>

            <tr *ngIf="!farms.length && !loading">
              <td colspan="5" class="empty">
                No farms found. Create your first farm.
              </td>
            </tr>

            <tr *ngIf="loading">
              <td colspan="5" class="empty">Loading farms...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: 18px 0;
      gap: 12px;
    }

    .counter {
      display: flex;
      align-items: baseline;
      gap: 9px;
      color: #849087;
      font-size: 12px;
    }

    .counter strong {
      color: #245c3a;
      font: 800 25px Manrope, sans-serif;
    }

    .add-btn {
      margin: 0;
      padding: 11px 17px;
    }

    .farm-form {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 17px;
      padding: 22px;
    }

    .farm-form label {
      display: grid;
      gap: 8px;
      color: #536158;
      font-size: 12px;
      font-weight: 700;
    }

    .farm-form input,
    .farm-form select,
    .farm-form textarea {
      width: 100%;
      padding: 11px;
      border: 1px solid #dce5dd;
      border-radius: 8px;
      font: inherit;
      color: #26382d;
      background: #fff;
    }

    .farm-form textarea {
      resize: vertical;
    }

    .full {
      grid-column: 1 / -1;
    }

    .checkbox-label {
      display: flex !important;
      align-items: center;
      gap: 9px !important;
    }

    .checkbox-label input {
      width: auto;
    }

    .form-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .form-actions .primary-btn {
      margin: 0;
    }

    .actions {
      display: flex;
      gap: 7px;
    }

    .delete-btn {
      border: 1px solid #f0d7d4;
      background: #fff;
      color: #b34b43;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 11px;
      cursor: pointer;
    }

    .message {
      margin: 12px 0;
      padding: 11px 14px;
      border-radius: 8px;
      font-size: 12px;
    }

    .success {
      color: #287348;
      background: #e6f4e9;
    }

    .error {
      color: #b34b43;
      background: #fff0ee;
    }

    @media(max-width: 650px) {
      .farm-form {
        grid-template-columns: 1fr;
        padding: 15px;
      }

      .full {
        grid-column: auto;
      }

      .toolbar {
        align-items: flex-start;
      }

      .actions {
        flex-direction: column;
      }
    }
  `]
})
export class FarmsComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  farms: Farm[] = [];
  organizations: Organization[] = [];

  loading = false;
  saving = false;
  formVisible = false;
  editing = false;

  success = '';
  error = '';

  selectedId: number | null = null;

  form = this.emptyForm();

  ngOnInit(): void {
    this.loadFarms();

    // Only PLATFORM_ADMIN can access this endpoint.
    // FARM_MANAGER will continue using their own organization.
    this.api.organizations().subscribe({
      next: data => {
        this.organizations = [...data];
        this.cdr.detectChanges();
      },
      error: () => {
        this.organizations = [];
        this.cdr.detectChanges();
      }
    });
  }

  emptyForm() {
    return {
      name: '',
      location: '',
      description: '',
      organizationId: null as number | null,
      isActive: true
    };
  }

  loadFarms(): void {
    this.loading = true;
    this.error = '';

    this.api.farms().subscribe({
      next: data => {
        this.farms = [...data];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Could not load farms.';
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

  openEdit(farm: Farm): void {
    this.form = {
      name: farm.name,
      location: farm.location || '',
      description: farm.description || '',
      organizationId: farm.organization?.id ?? null,
      isActive: farm.isActive
    };

    this.selectedId = farm.id;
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
      this.error = 'Farm name is required.';
      return;
    }

    if (!this.editing && this.organizations.length && !this.form.organizationId) {
      this.error = 'Please select an organization.';
      return;
    }

    this.saving = true;

    if (this.editing && this.selectedId !== null) {
      const data = {
        name: this.form.name.trim(),
        location: this.form.location.trim(),
        description: this.form.description.trim(),
        isActive: this.form.isActive
      };

      this.api.updateFarm(this.selectedId, data).subscribe({
        next: () => {
          this.saving = false;
          this.formVisible = false;
          this.success = 'Farm updated successfully.';
          this.loadFarms();
          this.cdr.detectChanges();
        },
        error: err => this.handleError(err)
      });
    } else {
      const data: {
        name: string;
        location?: string;
        description?: string;
        organizationId?: number;
      } = {
        name: this.form.name.trim(),
        location: this.form.location.trim(),
        description: this.form.description.trim()
      };

      if (this.form.organizationId !== null) {
        data.organizationId = this.form.organizationId;
      }

      this.api.createFarm(data).subscribe({
        next: () => {
          this.saving = false;
          this.formVisible = false;
          this.success = 'Farm created successfully.';
          this.loadFarms();
          this.cdr.detectChanges();
        },
        error: err => this.handleError(err)
      });
    }
  }

  remove(farm: Farm): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${farm.name}"?`
    );

    if (!confirmed) return;

    this.error = '';
    this.success = '';

    this.api.deleteFarm(farm.id).subscribe({
      next: () => {
        this.success = 'Farm deleted successfully.';
        this.loadFarms();
      },
      error: err => {
        this.error = err.error?.message || 'Could not delete farm.';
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