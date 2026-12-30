
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import {
  Repository,
  MoreThan,
} from 'typeorm';

import {
  Alert,
  AlertStatus,
} from './entities/alert.entity';

import {
  Rule,
  RuleOperator,
} from '../rules/entities/rule.entity';

import { Sensor } from '../sensors/entities/sensor.entity';
import { TelemetryReading } from '../telemetry/entities/telemetry-reading.entity';
import { UpdateAlertStatusDto } from './dto/update-alert-status.dto';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class AlertsService {
  constructor(
    @InjectRepository(Alert)
    private readonly alertRepository: Repository<Alert>,

    @InjectRepository(Rule)
    private readonly ruleRepository: Repository<Rule>,

    private readonly auditLogsService: AuditLogsService,

    private readonly eventsGateway: EventsGateway,
  ) {}

  private checkOrganization(alert: Alert, user: any) {
    if (user.role === 'PLATFORM_ADMIN') {
      return;
    }

    const organizationId = alert.organization?.id;

    if (
      !user.organizationId ||
      organizationId !== user.organizationId
    ) {
      throw new ForbiddenException(
        'You cannot access this alert',
      );
    }
  }

  async evaluateReading(
    reading: TelemetryReading,
    sensor: Sensor,
  ) {
    const organizationId =
      sensor.zone?.farm?.organization?.id;

    if (!organizationId) {
      throw new BadRequestException(
        'Sensor organization not found',
      );
    }

    const rules = await this.ruleRepository.find({
      where: {
        sensorType: sensor.type,
        isActive: true,
        organization: { id: organizationId },
      },
    });

    const createdAlerts: Alert[] = [];

    for (const rule of rules) {
      const value = Number(reading.value);
      const threshold = Number(rule.threshold);

      let conditionMatched = false;

      if (rule.operator === RuleOperator.LT) {
        conditionMatched = value < threshold;
      }

      if (rule.operator === RuleOperator.GT) {
        conditionMatched = value > threshold;
      }

      if (!conditionMatched) {
        continue;
      }

      const cooldownStart = new Date(
        Date.now() - rule.cooldownMinutes * 60 * 1000,
      );

      const recentAlert =
        await this.alertRepository.findOne({
          where: {
            rule: { id: rule.id },
            sensor: { id: sensor.id },
            triggeredAt: MoreThan(cooldownStart),
          },
        });

      if (recentAlert) {
        continue;
      }

      const alert = this.alertRepository.create({
        rule,
        sensor,
        value,
        status: AlertStatus.OPEN,
        triggeredAt: new Date(),
        organization: { id: organizationId } as any,
      });

      const savedAlert =
        await this.alertRepository.save(alert);

      // Audit automatic alert creation.
      await this.auditLogsService.create(
        {
          action: 'CREATE',
          entityType: 'ALERT',
          entityId: savedAlert.id,
          description: 'Alert created automatically from telemetry',
          metadata: {
            ruleId: rule.id,
            ruleName: rule.name,
            sensorId: sensor.id,
            value,
            threshold,
          },
        },
        {
          organizationId,
        },
      );

      // Emit a sanitized real-time event.
      this.eventsGateway.emitAlertCreated(
        organizationId,
        {
          alertId: savedAlert.id,
          ruleId: rule.id,
          ruleName: rule.name,
          sensorId: sensor.id,
          value,
          threshold,
          status: savedAlert.status,
          triggeredAt: savedAlert.triggeredAt,
        },
      );

      createdAlerts.push(savedAlert);
    }

    return createdAlerts;
  }

  async findAll(user: any) {
    const query = this.alertRepository
      .createQueryBuilder('alert')
      .leftJoinAndSelect('alert.rule', 'rule')
      .leftJoinAndSelect('alert.sensor', 'sensor')
      .leftJoinAndSelect('alert.organization', 'organization')
      .orderBy('alert.triggeredAt', 'DESC');

    if (user.role !== 'PLATFORM_ADMIN') {
      if (!user.organizationId) {
        throw new ForbiddenException(
          'Organization not found for this user',
        );
      }

      query.where(
        'organization.id = :organizationId',
        { organizationId: user.organizationId },
      );
    }

    return query.getMany();
  }

  async updateStatus(
    id: number,
    dto: UpdateAlertStatusDto,
    user: any,
  ) {
    const alert = await this.alertRepository.findOne({
      where: { id },
      relations: {
        organization: true,
      },
    });

    if (!alert) {
      throw new NotFoundException('Alert not found');
    }

    this.checkOrganization(alert, user);

    if (
      user.role !== 'PLATFORM_ADMIN' &&
      user.role !== 'FARM_MANAGER' &&
      user.role !== 'OPERATOR'
    ) {
      throw new ForbiddenException(
        'You cannot update this alert',
      );
    }

    const previousStatus = alert.status;

    alert.status = dto.status;

    if (dto.status === AlertStatus.ACKNOWLEDGED) {
      alert.acknowledgedAt = new Date();
      alert.resolvedAt = null;
    } else if (dto.status === AlertStatus.RESOLVED) {
      alert.resolvedAt = new Date();

      if (!alert.acknowledgedAt) {
        alert.acknowledgedAt = new Date();
      }
    } else if (dto.status === AlertStatus.OPEN) {
      alert.acknowledgedAt = null;
      alert.resolvedAt = null;
    }

    const savedAlert =
      await this.alertRepository.save(alert);

    // Audit status change only when the status actually changes.
    if (previousStatus !== savedAlert.status) {
      await this.auditLogsService.create(
        {
          action: 'STATUS_CHANGE',
          entityType: 'ALERT',
          entityId: savedAlert.id,
          description: `Alert status changed from ${previousStatus} to ${savedAlert.status}`,
          metadata: {
            previousStatus,
            newStatus: savedAlert.status,
          },
        },
        {
          ...user,
          organizationId: alert.organization.id,
        },
      );

      // Emit status update after successful audit logging.
      this.eventsGateway.emitAlertUpdated(
        alert.organization.id,
        {
          alertId: savedAlert.id,
          previousStatus,
          status: savedAlert.status,
          acknowledgedAt: savedAlert.acknowledgedAt,
          resolvedAt: savedAlert.resolvedAt,
        },
      );
    }

    return savedAlert;
  }
}
