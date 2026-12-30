import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AlertItem, AuditLog, Sensor, Telemetry } from './models';
import { Farm, Organization, Zone } from './models';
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
    organizations() {
    return this.http.get<Organization[]>(
      `${this.baseUrl}/organizations`
    );
  }

  farms() {
    return this.http.get<Farm[]>(
      `${this.baseUrl}/farms`
    );
  }

  createFarm(data: {
    name: string;
    location?: string;
    description?: string;
    organizationId?: number;
  }) {
    return this.http.post<Farm>(
      `${this.baseUrl}/farms`,
      data
    );
  }

  updateFarm(id: number, data: {
    name?: string;
    location?: string;
    description?: string;
    isActive?: boolean;
  }) {
    return this.http.patch<Farm>(
      `${this.baseUrl}/farms/${id}`,
      data
    );
  }

  deleteFarm(id: number) {
    return this.http.delete(
      `${this.baseUrl}/farms/${id}`
    );
  }
  zones() {
  return this.http.get<Zone[]>(`${this.baseUrl}/zones`);
}

createZone(data: {
  name: string;
  farmId: number;
  cropType?: string;
  description?: string;
  area?: number;
}) {
  return this.http.post<Zone>(`${this.baseUrl}/zones`, data);
}

updateZone(id: number, data: {
  name?: string;
  cropType?: string;
  description?: string;
  area?: number;
  isActive?: boolean;
}) {
  return this.http.patch<Zone>(`${this.baseUrl}/zones/${id}`, data);
}

deleteZone(id: number) {
  return this.http.delete(`${this.baseUrl}/zones/${id}`);
}
createSensor(data: {
  name: string;
  serialNumber: string;
  type: string;
  zoneId: number;
}) {
  return this.http.post<Sensor>(`${this.baseUrl}/sensors`, data);
}

updateSensor(id: number, data: {
  name?: string;
  type?: string;
}) {
  return this.http.patch<Sensor>(`${this.baseUrl}/sensors/${id}`, data);
}

deleteSensor(id: number) {
  return this.http.delete(`${this.baseUrl}/sensors/${id}`);
}
rules() {
  return this.http.get<any[]>(`${this.baseUrl}/rules`);
}

}