
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AlertsController } from './alerts.controller';
import { AlertsService } from './alerts.service';
import { EventsModule } from '../events/events.module';
import { Alert } from './entities/alert.entity';
import { Rule } from '../rules/entities/rule.entity';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Alert, Rule]),
    AuditLogsModule, EventsModule,
  ],
  controllers: [AlertsController],
  providers: [AlertsService],
  exports: [AlertsService],
})
export class AlertsModule {}
