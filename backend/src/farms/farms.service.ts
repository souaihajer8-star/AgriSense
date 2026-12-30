
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Farm } from './entities/farm.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { UserRole } from '../users/entities/user.entity';

import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';

@Injectable()
export class FarmsService {
  constructor(
    @InjectRepository(Farm)
    private readonly farmRepository: Repository<Farm>,

    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  private checkWritePermission(user: any) {
    if (
      user.role !== UserRole.PLATFORM_ADMIN &&
      user.role !== UserRole.FARM_MANAGER
    ) {
      throw new ForbiddenException('You cannot modify farms');
    }
  }

  async findAll(user: any) {
    if (user.role === UserRole.PLATFORM_ADMIN) {
      return this.farmRepository.find({
        relations: { organization: true },
      });
    }

    if (!user.organizationId) {
      throw new ForbiddenException('User has no organization');
    }

    return this.farmRepository.find({
      where: {
        organization: { id: user.organizationId },
      },
      relations: { organization: true },
    });
  }

  async findOne(id: number, user: any) {
    const farm = await this.farmRepository.findOne({
      where: { id },
      relations: { organization: true },
    });

    if (!farm) {
      throw new NotFoundException('Farm not found');
    }

    if (
      user.role !== UserRole.PLATFORM_ADMIN &&
      farm.organization.id !== user.organizationId
    ) {
      throw new ForbiddenException('Access denied');
    }

    return farm;
  }

  async create(dto: CreateFarmDto, user: any) {
    this.checkWritePermission(user);

    let organizationId: number;

    if (user.role === UserRole.PLATFORM_ADMIN) {
      if (!dto.organizationId) {
        throw new BadRequestException('organizationId is required');
      }

      organizationId = dto.organizationId;
    } else {
      if (!user.organizationId) {
        throw new ForbiddenException('User has no organization');
      }

      organizationId = user.organizationId;
    }

    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });

    if (!organization || !organization.isActive) {
      throw new BadRequestException('Invalid or inactive organization');
    }

    const farm = this.farmRepository.create({
      name: dto.name,
      location: dto.location ?? null,
      description: dto.description ?? null,
      organization,
    });

    return this.farmRepository.save(farm);
  }

  async update(id: number, dto: UpdateFarmDto, user: any) {
    this.checkWritePermission(user);

    const farm = await this.findOne(id, user);

    Object.assign(farm, dto);

    return this.farmRepository.save(farm);
  }

  async remove(id: number, user: any) {
    this.checkWritePermission(user);

    const farm = await this.findOne(id, user);

    await this.farmRepository.remove(farm);

    return { message: 'Farm deleted successfully' };
  }
}
