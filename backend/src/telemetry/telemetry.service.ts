
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { TelemetryReading } from './entities/telemetry-reading.entity';
import { Sensor } from '../sensors/entities/sensor.entity';
import { CreateTelemetryReadingDto } from './dto/create-telemetry-reading.dto';
import { AlertsService } from '../alerts/alerts.service';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger(TelemetryService.name);

  constructor(
    @InjectRepository(TelemetryReading)
    private readonly readingRepository: Repository<TelemetryReading>,

    @InjectRepository(Sensor)
    private readonly sensorRepository: Repository<Sensor>,

    private readonly alertsService: AlertsService,

    private readonly eventsGateway: EventsGateway,
  ) {}

  private checkOrganization(sensor: Sensor, user: any) {
    if (user.role === 'PLATFORM_ADMIN') {
      return;
    }

    const organizationId = sensor.zone?.farm?.organization?.id;

    if (
      !user.organizationId ||
      organizationId !== user.organizationId
    ) {
      throw new ForbiddenException(
        'You cannot access this sensor',
      );
    }
  }

  async create(dto: CreateTelemetryReadingDto, user: any) {
    const sensor = await this.sensorRepository.findOne({
      where: { id: dto.sensorId },
      relations: {
        zone: {
          farm: {
            organization: true,
          },
        },
      },
    });

    if (!sensor) {
      throw new NotFoundException('Sensor not found');
    }

    this.checkOrganization(sensor, user);

    if (!Number.isFinite(dto.value)) {
      throw new BadRequestException('Invalid telemetry value');
    }

    const recordedAt = dto.recordedAt
      ? new Date(dto.recordedAt)
      : new Date();

    if (Number.isNaN(recordedAt.getTime())) {
      throw new BadRequestException('Invalid recordedAt date');
    }

    const reading = this.readingRepository.create({
      sensor,
      value: dto.value,
      unit: dto.unit,
      recordedAt,
    });

    const saved = await this.readingRepository.save(reading);

    sensor.status = 'ONLINE' as any;
    sensor.lastSeenAt = recordedAt;

    await this.sensorRepository.save(sensor);

    // Send real-time telemetry update to the sensor's organization.
    const organizationId = sensor.zone?.farm?.organization?.id;

    if (organizationId) {
      this.eventsGateway.emitTelemetryCreated(
        organizationId,
        {
          telemetryId: saved.id,
          sensorId: sensor.id,
          value: saved.value,
          unit: saved.unit,
          recordedAt: saved.recordedAt,
        },
      );
    }

    // Evaluate active rules and create alerts when needed.
    try {
      await this.alertsService.evaluateReading(saved, sensor);
    } catch (error) {
      this.logger.error(
        `Alert evaluation failed for sensor ${sensor.id}`,
        error instanceof Error ? error.stack : String(error),
      );
    }

    return saved;
  }

  async findBySensor(sensorId: number, user: any) {
    const sensor = await this.sensorRepository.findOne({
      where: { id: sensorId },
      relations: {
        zone: {
          farm: {
            organization: true,
          },
        },
      },
    });

    if (!sensor) {
      throw new NotFoundException('Sensor not found');
    }

    this.checkOrganization(sensor, user);

    return this.readingRepository.find({
      where: { sensor: { id: sensorId } },
      order: { recordedAt: 'DESC' },
      take: 100,
    });
  }
  async findAll(user: any) {
  const query = this.readingRepository
    .createQueryBuilder('reading')
    .leftJoinAndSelect('reading.sensor', 'sensor')
    .leftJoinAndSelect('sensor.zone', 'zone')
    .leftJoinAndSelect('zone.farm', 'farm')
    .leftJoinAndSelect('farm.organization', 'organization')
    .orderBy('reading.recordedAt', 'DESC')
    .take(500);

  if (user.role !== 'PLATFORM_ADMIN') {
    if (!user.organizationId) {
      throw new ForbiddenException(
        'You do not belong to an organization',
      );
    }

    query.where(
      'organization.id = :organizationId',
      { organizationId: user.organizationId },
    );
  }

  return query.getMany();
}
}
