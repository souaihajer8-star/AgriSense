
import { Injectable, Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class EventsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(EventsGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    let token = client.handshake.auth?.token;

    if (typeof token !== 'string') {
      const authorization =
        client.handshake.headers.authorization;

      token =
        typeof authorization === 'string'
          ? authorization.replace(/^Bearer\s+/i, '')
          : undefined;
    }

    if (typeof token !== 'string' || !token.trim()) {
      client.disconnect(true);
      return;
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);

      const role = payload.role;
      const organizationId = Number(payload.organizationId);

      if (!payload.sub || !role) {
        client.disconnect(true);
        return;
      }

      if (role === 'PLATFORM_ADMIN') {
        client.data.user = {
          userId: payload.sub,
          role,
          organizationId: null,
        };

        await client.join('platform-admin');
      } else {
        if (
          !Number.isInteger(organizationId) ||
          organizationId <= 0
        ) {
          client.disconnect(true);
          return;
        }

        client.data.user = {
          userId: payload.sub,
          role,
          organizationId,
        };

        await client.join(`organization:${organizationId}`);
      }

      this.logger.log(`WebSocket connected: ${client.id}`);
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`WebSocket disconnected: ${client.id}`);
  }

  emitTelemetryCreated(
    organizationId: number,
    data: Record<string, unknown>,
  ) {
    this.emitToOrganization('telemetry.created', organizationId, data);
  }

  emitAlertCreated(
    organizationId: number,
    data: Record<string, unknown>,
  ) {
    this.emitToOrganization('alert.created', organizationId, data);
  }

  emitAlertUpdated(
    organizationId: number,
    data: Record<string, unknown>,
  ) {
    this.emitToOrganization('alert.updated', organizationId, data);
  }

  private emitToOrganization(
    event: string,
    organizationId: number,
    data: Record<string, unknown>,
  ) {
    this.server
      .to([`organization:${organizationId}`, 'platform-admin'])
      .emit(event, {
        ...data,
        organizationId,
      });
  }
}
