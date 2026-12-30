import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Crop } from './entities/crop.entity';
import { Zone } from '../zones/entities/zone.entity';
import { UserRole } from '../users/entities/user.entity';

import { CreateCropDto } from './dto/create-crop.dto';
import { UpdateCropDto } from './dto/update-crop.dto';

@Injectable()
export class CropsService {
  constructor(
    @InjectRepository(Crop)
    private readonly cropRepository: Repository<Crop>,

    @InjectRepository(Zone)
    private readonly zoneRepository: Repository<Zone>,
  ) {}

  private checkWritePermission(user: any) {
    if (
      user.role !== UserRole.PLATFORM_ADMIN &&
      user.role !== UserRole.FARM_MANAGER
    ) {
      throw new ForbiddenException('You cannot modify crops');
    }
  }

  private validateDates(
    plantingDate?: string | null,
    expectedHarvestDate?: string | null,
  ) {
    if (
      plantingDate &&
      expectedHarvestDate &&
      new Date(expectedHarvestDate) < new Date(plantingDate)
    ) {
      throw new BadRequestException(
        'Expected harvest date cannot be before planting date',
      );
    }
  }

  async findAll(user: any, includeArchived = false) {
    const query = this.cropRepository
      .createQueryBuilder('crop')
      .leftJoinAndSelect('crop.zone', 'zone')
      .leftJoinAndSelect('zone.farm', 'farm')
      .leftJoinAndSelect('farm.organization', 'organization');

    if (user.role !== UserRole.PLATFORM_ADMIN) {
      if (!user.organizationId) {
        throw new ForbiddenException('User has no organization');
      }

      query.where('organization.id = :organizationId', {
        organizationId: user.organizationId,
      });
    }

    if (!includeArchived) {
      query.andWhere('crop.isActive = :isActive', {
        isActive: true,
      });
    }

    return query.orderBy('crop.createdAt', 'DESC').getMany();
  }

  async findOne(id: number, user: any) {
    const crop = await this.cropRepository.findOne({
      where: { id },
      relations: {
        zone: {
          farm: {
            organization: true,
          },
        },
      },
    });

    if (!crop) {
      throw new NotFoundException('Crop not found');
    }

    if (
      user.role !== UserRole.PLATFORM_ADMIN &&
      crop.zone.farm.organization.id !== user.organizationId
    ) {
      throw new ForbiddenException('Access denied');
    }

    return crop;
  }

  async create(dto: CreateCropDto, user: any) {
    this.checkWritePermission(user);

    this.validateDates(dto.plantingDate, dto.expectedHarvestDate);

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

    const crop = this.cropRepository.create({
      name: dto.name,
      variety: dto.variety ?? null,
      plantingDate: dto.plantingDate ?? null,
      expectedHarvestDate: dto.expectedHarvestDate ?? null,
      zone,
    });

    return this.cropRepository.save(crop);
  }

  async update(id: number, dto: UpdateCropDto, user: any) {
    this.checkWritePermission(user);

    const crop = await this.findOne(id, user);

    const plantingDate =
      dto.plantingDate !== undefined
        ? dto.plantingDate
        : crop.plantingDate;

    const harvestDate =
      dto.expectedHarvestDate !== undefined
        ? dto.expectedHarvestDate
        : crop.expectedHarvestDate;

    this.validateDates(plantingDate, harvestDate);

    Object.assign(crop, dto);

    return this.cropRepository.save(crop);
  }

  async archive(id: number, user: any) {
    this.checkWritePermission(user);

    const crop = await this.findOne(id, user);

    if (!crop.isActive) {
      throw new BadRequestException('Crop is already archived');
    }

    crop.isActive = false;

    return this.cropRepository.save(crop);
  }

  async restore(id: number, user: any) {
    this.checkWritePermission(user);

    const crop = await this.findOne(id, user);

    if (crop.isActive) {
      throw new BadRequestException('Crop is already active');
    }

    if (!crop.zone.isActive || !crop.zone.farm.isActive) {
      throw new BadRequestException(
        'Cannot restore a crop in an inactive zone or farm',
      );
    }

    crop.isActive = true;

    return this.cropRepository.save(crop);
  }
}
