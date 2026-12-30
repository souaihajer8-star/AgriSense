import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Zone } from './entities/zone.entity';
import { Farm } from '../farms/entities/farm.entity';
import { UserRole } from '../users/entities/user.entity';

import { CreateZoneDto } from './dto/create-zone.dto';
import { UpdateZoneDto } from './dto/update-zone.dto';

@Injectable()
export class ZonesService {
  constructor(
    @InjectRepository(Zone)
    private readonly zoneRepository: Repository<Zone>,

    @InjectRepository(Farm)
    private readonly farmRepository: Repository<Farm>,
  ) {}

  private checkWritePermission(user: any) {
    if (
      user.role !== UserRole.PLATFORM_ADMIN &&
      user.role !== UserRole.FARM_MANAGER
    ) {
      throw new ForbiddenException('You cannot modify zones');
    }
  }

  async findAll(user: any) {
    if (user.role === UserRole.PLATFORM_ADMIN) {
      return this.zoneRepository.find({
        relations: { farm: { organization: true } },
      });
    }

    if (!user.organizationId) {
      throw new ForbiddenException('User has no organization');
    }

    return this.zoneRepository
      .createQueryBuilder('zone')
      .innerJoinAndSelect('zone.farm', 'farm')
      .innerJoinAndSelect('farm.organization', 'organization')
      .where('organization.id = :organizationId', {
        organizationId: user.organizationId,
      })
      .getMany();
  }

  async findOne(id: number, user: any) {
    const zone = await this.zoneRepository.findOne({
      where: { id },
      relations: { farm: { organization: true } },
    });

    if (!zone) {
      throw new NotFoundException('Zone not found');
    }

    if (
      user.role !== UserRole.PLATFORM_ADMIN &&
      zone.farm.organization.id !== user.organizationId
    ) {
      throw new ForbiddenException('Access denied');
    }

    return zone;
  }

  async create(dto: CreateZoneDto, user: any) {
    this.checkWritePermission(user);

    const farm = await this.farmRepository.findOne({
      where: { id: dto.farmId },
      relations: { organization: true },
    });

    if (!farm || !farm.isActive) {
      throw new BadRequestException('Invalid or inactive farm');
    }

    if (
      user.role !== UserRole.PLATFORM_ADMIN &&
      farm.organization.id !== user.organizationId
    ) {
      throw new ForbiddenException('Access denied to this farm');
    }

    const zone = this.zoneRepository.create({
      name: dto.name,
      cropType: dto.cropType ?? null,
      description: dto.description ?? null,
      area: dto.area ?? null,
      farm,
    });

    return this.zoneRepository.save(zone);
  }

  async update(id: number, dto: UpdateZoneDto, user: any) {
    this.checkWritePermission(user);

    const zone = await this.findOne(id, user);

    Object.assign(zone, dto);

    return this.zoneRepository.save(zone);
  }

  async remove(id: number, user: any) {
    this.checkWritePermission(user);

    const zone = await this.findOne(id, user);

    await this.zoneRepository.remove(zone);

    return { message: 'Zone deleted successfully' };
  }
}