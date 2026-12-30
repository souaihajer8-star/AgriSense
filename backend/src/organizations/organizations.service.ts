import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Organization } from './entities/organization.entity';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  private checkAdmin(user: any) {
    if (user.role !== 'PLATFORM_ADMIN') {
      throw new ForbiddenException(
        'Only PLATFORM_ADMIN can manage organizations',
      );
    }
  }

  async findAll(user: any) {
    this.checkAdmin(user);

    return this.organizationRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number, user: any) {
    this.checkAdmin(user);

    const organization = await this.organizationRepository.findOne({
      where: { id },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async create(dto: CreateOrganizationDto, user: any) {
    this.checkAdmin(user);

    const existing = await this.organizationRepository.findOne({
      where: { name: dto.name },
    });

    if (existing) {
      throw new ConflictException('Organization name already exists');
    }

    const organization = this.organizationRepository.create({
      name: dto.name,
      description: dto.description,
      isActive: true,
    });

    return this.organizationRepository.save(organization);
  }

  async update(
    id: number,
    dto: UpdateOrganizationDto,
    user: any,
  ) {
    this.checkAdmin(user);

    const organization = await this.findOne(id, user);

    if (dto.name && dto.name !== organization.name) {
      const existing = await this.organizationRepository.findOne({
        where: { name: dto.name },
      });

      if (existing) {
        throw new ConflictException('Organization name already exists');
      }
    }

    Object.assign(organization, dto);

    return this.organizationRepository.save(organization);
  }

  async remove(id: number, user: any) {
    this.checkAdmin(user);

    const organization = await this.findOne(id, user);

    await this.organizationRepository.remove(organization);

    return { message: 'Organization deleted successfully' };
  }
}