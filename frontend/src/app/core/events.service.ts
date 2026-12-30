import { Injectable, NgZone, inject } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EventsService {
  private zone = inject(NgZone);
  private socket?: Socket;
  readonly telemetryCreated = new Subject<unknown>();
  readonly alertCreated = new Subject<unknown>();
  readonly alertUpdated = new Subject<unknown>();

  connect(): void {
    if (this.socket?.connected) return;
    const token = localStorage.getItem('agrisense_token');
    this.socket = io('http://localhost:3000', {
      transports: ['websocket'],
      auth: token ? { token } : {}
    });
    this.socket.on('telemetry.created', data => this.zone.run(() => this.telemetryCreated.next(data)));
    this.socket.on('alert.created', data => this.zone.run(() => this.alertCreated.next(data)));
    this.socket.on('alert.updated', data => this.zone.run(() => this.alertUpdated.next(data)));
    this.socket.on('connect_error', err => console.warn('WebSocket connection error:', err.message));
  }
  disconnect(): void { this.socket?.disconnect(); this.socket = undefined; }
}