export interface Sensor {
  id: number;
  name: string;
  serialNumber?: string;
  type: string;
  status: string;
  lastSeenAt?: string;
}
export interface AlertItem {
  id: number;
  rule?: { id: number; name: string; sensorType?: string; threshold?: string };
  sensor?: { id: number; name: string; type?: string };
  value: string | number;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED' | string;
  triggeredAt: string;
}
export interface AuditLog {
  id: number;
  action: string;
  entityType: string;
  entityId?: number;
  description?: string;
  createdAt: string;
}
export interface Telemetry {
  id: number;
  value: string | number;
  unit?: string;
  recordedAt: string;
  sensor?: { id: number; name: string; type?: string };
}