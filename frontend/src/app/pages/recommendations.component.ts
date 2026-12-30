
import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';
import { Subject, timer, forkJoin } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-recommendations',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-intro">
      <div>
        <h1>Irrigation Recommendations</h1>
        <p>
          Recommendations based on the latest soil moisture readings
          and active organization rules.
        </p>
        <small>Auto-refresh every 5 seconds</small>
      </div>
      <button class="outline-btn" (click)="load()">Refresh</button>
    </div>

    <div *ngIf="loading" class="empty">Analyzing sensor readings...</div>
    <div *ngIf="error" class="error">{{ error }}</div>

    <section class="panel" *ngIf="!loading">
      <div class="panel-head">
        <h2>Recommendations</h2>
        <span>{{ recommendations.length }} sensors analyzed</span>
      </div>

      <div class="recommendation"
           *ngFor="let item of recommendations">

        <div class="recommendation-head">
          <div>
            <h3>{{ item.sensorName }}</h3>
            <p>{{ item.farmName }} · {{ item.zoneName }}</p>
          </div>

          <span class="status" [class.warning]="item.level === 'warning'"
                [class.success]="item.level === 'success'">
            {{ item.label }}
          </span>
        </div>

        <div class="reading">
          Latest soil moisture:
          <strong>{{ item.value }} {{ item.unit }}</strong>
        </div>

        <p class="message">{{ item.message }}</p>

        <small *ngIf="item.ruleName">
          Rule: {{ item.ruleName }}
        </small>
        <small>
          Reading date: {{ item.recordedAt | date:'short' }}
        </small>
      </div>

      <div class="empty" *ngIf="recommendations.length === 0">
        No soil moisture readings are available yet.
      </div>
    </section>

    <p class="note">
      Recommendations are rule-based decision support.
      They do not automatically control irrigation equipment.
    </p>
  `,
  styles: [`
    .page-intro {
      display:flex; justify-content:space-between;
      align-items:center; gap:16px; margin-bottom:24px;
    }
    h1 { margin:0 0 6px; }
    .page-intro p { margin:0; color:#718078; }
    .page-intro small { color:#718078; }
    .panel { background:white; padding:20px; border-radius:14px; }
    .panel-head {
      display:flex; justify-content:space-between;
      align-items:center; margin-bottom:18px;
    }
    .panel-head h2 { margin:0; font-size:18px; }
    .recommendation {
      border:1px solid #e6ece7; border-radius:12px;
      padding:18px; margin-bottom:14px;
    }
    .recommendation-head {
      display:flex; justify-content:space-between;
      align-items:center; gap:12px;
    }
    .recommendation h3 { margin:0 0 5px; }
    .recommendation p { color:#718078; }
    .reading { margin-top:16px; }
    .message { margin:12px 0; }
    .recommendation small {
      display:block; color:#718078; margin-top:7px;
    }
    .status {
      padding:6px 10px; border-radius:20px;
      background:#edf0ed; font-size:12px;
    }
    .status.warning { background:#fff1d6; color:#875500; }
    .status.success { background:#e3f4e8; color:#23643a; }
    .note { color:#718078; font-size:13px; margin-top:16px; }
    .outline-btn {
      background:white; border:1px solid #cad5cc;
      padding:10px 16px; border-radius:8px; cursor:pointer;
    }
    .empty { padding:24px; text-align:center; color:#718078; }
    .error { color:#b42318; margin-bottom:15px; }
    @media(max-width:600px) {
      .page-intro { align-items:flex-start; flex-direction:column; }
      .recommendation-head {
        align-items:flex-start; flex-direction:column;
      }
    }
  `]
})
export class RecommendationsComponent implements OnInit, OnDestroy {
  readings: any[] = [];
  rules: any[] = [];
  recommendations: any[] = [];
  loading = true;
  error = '';

  private destroy$ = new Subject<void>();

constructor(
  private api: ApiService,
  private cdr: ChangeDetectorRef
) {}
  ngOnInit() {
    timer(0, 5000).pipe(
      switchMap(() =>
        forkJoin({
          telemetry: this.api.telemetry(),
          rules: this.api.rules()
        })
      ),
      takeUntil(this.destroy$)
    ).subscribe({
      next: data => {
        this.readings = data.telemetry || [];
        this.rules = data.rules || [];
        this.buildRecommendations();
        this.loading = false;
        this.error = '';
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Unable to load recommendations data.';
        this.loading = false;
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  load() {
    this.loading = true;
    this.api.telemetry().subscribe({
      next: telemetry => {
        this.api.rules().subscribe({
          next: rules => {
            this.readings = telemetry || [];
            this.rules = rules || [];
            this.buildRecommendations();
            this.loading = false;
            this.error = '';
          },
          error: () => {
            this.error = 'Unable to load irrigation rules.';
            this.loading = false;
          }
        });
      },
      error: () => {
        this.error = 'Unable to load telemetry readings.';
        this.loading = false;
      }
    });
  }

  buildRecommendations() {
    const latestBySensor = new Map<number, any>();

    for (const reading of this.readings) {
      const sensor = reading.sensor;

      if (!sensor || sensor.type !== 'SOIL_MOISTURE') {
        continue;
      }

      const current = latestBySensor.get(sensor.id);

      if (
        !current ||
        new Date(reading.recordedAt).getTime() >
        new Date(current.recordedAt).getTime()
      ) {
        latestBySensor.set(sensor.id, reading);
      }
    }

    this.recommendations = Array.from(latestBySensor.values())
      .map(reading => {
        const sensor = reading.sensor;
        const value = Number(reading.value);

        const matchingRule = this.rules.find(rule => {
          if (
            !rule.isActive ||
            rule.sensorType !== 'SOIL_MOISTURE'
          ) {
            return false;
          }

          if (
            sensor.zone?.farm?.organization?.id &&
            rule.organization?.id &&
            sensor.zone.farm.organization.id !== rule.organization.id
          ) {
            return false;
          }

          const threshold = Number(rule.threshold);

          return (
            (rule.operator === 'LT' && value < threshold) ||
            (rule.operator === 'GT' && value > threshold)
          );
        });

        let level = 'success';
        let label = 'No rule triggered';
        let message =
          'No active soil moisture rule is triggered by the latest reading. Continue monitoring the sensor.';

        if (matchingRule) {
          level = 'warning';
          label = 'Rule triggered';

          if (matchingRule.operator === 'LT') {
            message =
              'Soil moisture is below the configured threshold. Inspect the zone and evaluate whether irrigation is needed.';
          } else {
            message =
              'Soil moisture is above the configured threshold. Check the zone conditions and avoid unnecessary irrigation until verified.';
          }
        }

        return {
          sensorName: sensor.name,
          farmName: sensor.zone?.farm?.name || 'Unknown farm',
          zoneName: sensor.zone?.name || 'Unknown zone',
          value,
          unit: reading.unit,
          recordedAt: reading.recordedAt,
          ruleName: matchingRule?.name || '',
          level,
          label,
          message
        };
      });
  }
}
