
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Interval } from '@nestjs/schedule';
import { Sensor } from './entities/sensor.entity';
import { Zone } from '../zones/entities/zone.entity';
import { UserRole } from '../users/entities/user.entity';

import { CreateSensorDto } from './dto/create-sensor.dto';
import { UpdateSensorDto } from './dto/update-sensor.dto';

@Injectable()
export class SensorsService {
  constructor(
    @InjectRepository(Sensor)
    private readonly sensorRepository: Repository<Sensor>,

    @InjectRepository(Zone)
    private readonly zoneRepository: Repository<Zone>,
  ) {}

  private checkWritePermission(user: any) {
    if (
      user.role !== UserRole.PLATFORM_ADMIN &&
      user.role !== UserRole.FARM_MANAGER
    ) {
      throw new ForbiddenException('You cannot modify sensors');
    }
  }

  async findAll(user: any) {
    const query = this.sensorRepository
      .createQueryBuilder('sensor')
      .innerJoinAndSelect('sensor.zone', 'zone')
      .innerJoinAndSelect('zone.farm', 'farm')
      .innerJoinAndSelect('farm.organization', 'organization');

    if (user.role !== UserRole.PLATFORM_ADMIN) {
      if (!user.organizationId) {
        throw new ForbiddenException('User has no organization');
      }

      query.where('organization.id = :organizationId', {
        organizationId: user.organizationId,
      });
    }

    return query.getMany();
  }

  async findOne(id: number, user: any) {
    const sensor = await this.sensorRepository.findOne({
      where: { id },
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

    if (
      user.role !== UserRole.PLATFORM_ADMIN &&
      sensor.zone.farm.organization.id !== user.organizationId
    ) {
      throw new ForbiddenException('Access denied');
    }

    return sensor;
  }

  async create(dto: CreateSensorDto, user: any) {
    this.checkWritePermission(user);

    const zone = await this.zoneRepository.findOne({
      where: { id: dto.zoneId },
      relations: {
        farm: {
          organization: true,
        },
      },
    });

    if (!zone || !zone.isActive || !zone.farm.isActive) {
      throw new BadRequestException('Invalid or inactive zone');
    }

    if (
      user.role !== UserRole.PLATFORM_ADMIN &&
      zone.farm.organization.id !== user.organizationId
    ) {
      throw new ForbiddenException('Access denied to this zone');
    }

    const sensor = this.sensorRepository.create({
      name: dto.name,
      serialNumber: dto.serialNumber,
      type: dto.type,
      zone,
    });

    return this.sensorRepository.save(sensor);
  }

  async update(id: number, dto: UpdateSensorDto, user: any) {
    this.checkWritePermission(user);

    const sensor = await this.findOne(id, user);

    Object.assign(sensor, dto);

    return this.sensorRepository.save(sensor);
  }

  async remove(id: number, user: any) {
    this.checkWritePermission(user);

    const sensor = await this.findOne(id, user);

    await this.sensorRepository.remove(sensor);

    return { message: 'Sensor deleted successfully' };
  }
  @Interval(10000)
async checkOfflineSensors() {
  const threshold = new Date(Date.now() - 30000);

  const result = await this.sensorRepository
    .createQueryBuilder()
    .update(Sensor)
    .set({ status: 'OFFLINE' as any })
    .where('status = :status', { status: 'ONLINE' })
    .andWhere('lastSeenAt IS NOT NULL')
    .andWhere('lastSeenAt < :threshold', { threshold })
    .execute();

  if (result.affected && result.affected > 0) {
    console.log(
      `${result.affected} sensor(s) changed to OFFLINE`,
    );
  }
}
}
