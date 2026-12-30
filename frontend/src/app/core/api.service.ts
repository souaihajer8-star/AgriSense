import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AlertItem, AuditLog, Sensor, Telemetry } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  // Change this if your NestJS API uses another host or port.
  readonly baseUrl = 'http://localhost:3000';

  login(email: string, password: string): Observable<{ access_token?: string; accessToken?: string; token?: string }> {
    return this.http.post<{ access_token?: string; accessToken?: string; token?: string }>(
      `${this.baseUrl}/auth/login`, { email, password }
    );
  }
  sensors(): Observable<Sensor[]> { return this.http.get<Sensor[]>(`${this.baseUrl}/sensors`); }
  alerts(): Observable<AlertItem[]> { return this.http.get<AlertItem[]>(`${this.baseUrl}/alerts`); }
  auditLogs(): Observable<AuditLog[]> { return this.http.get<AuditLog[]>(`${this.baseUrl}/audit-logs`); }
  telemetry(): Observable<Telemetry[]> { return this.http.get<Telemetry[]>(`${this.baseUrl}/telemetry`); }
  updateAlert(id: number, status: string): Observable<AlertItem> {
    return this.http.patch<AlertItem>(`${this.baseUrl}/alerts/${id}/status`, { status });
  }
}