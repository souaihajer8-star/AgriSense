
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Rule } from './entities/rule.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { CreateRuleDto } from './dto/create-rule.dto';
import { UpdateRuleDto } from './dto/update-rule.dto';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class RulesService {
  constructor(
    @InjectRepository(Rule)
    private readonly ruleRepository: Repository<Rule>,

    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,

    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(dto: CreateRuleDto, user: any) {
    if (
      user.role !== 'PLATFORM_ADMIN' &&
      user.role !== 'FARM_MANAGER'
    ) {
      throw new ForbiddenException('You cannot create rules');
    }

    let organizationId: number;

    if (user.role === 'PLATFORM_ADMIN') {
      if (!dto.organizationId) {
        throw new BadRequestException(
          'organizationId is required',
        );
      }
      organizationId = dto.organizationId;
    } else {
      if (!user.organizationId) {
        throw new ForbiddenException(
          'You do not belong to an organization',
        );
      }
      organizationId = user.organizationId;
    }

    const organization =
      await this.organizationRepository.findOne({
        where: { id: organizationId, isActive: true },
      });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    const rule = this.ruleRepository.create({
      cooldownMinutes: dto.cooldownMinutes ?? 5,
      name: dto.name,
      sensorType: dto.sensorType,
      metric: dto.metric,
      operator: dto.operator,
      threshold: dto.threshold,
      isActive: dto.isActive ?? true,
      organization,
    });

    const savedRule = await this.ruleRepository.save(rule);

    await this.auditLogsService.create(
      {
        action: 'CREATE',
        entityType: 'RULE',
        entityId: savedRule.id,
        description: `Rule "${savedRule.name}" created`,
        metadata: {
          sensorType: savedRule.sensorType,
          metric: savedRule.metric,
          operator: savedRule.operator,
          threshold: savedRule.threshold,
        },
      },
      {
        ...user,
        organizationId,
      },
    );

    return savedRule;
  }

  async findAll(user: any) {
    if (user.role === 'PLATFORM_ADMIN') {
      return this.ruleRepository.find({
        relations: { organization: true },
        order: { createdAt: 'DESC' },
      });
    }

    if (!user.organizationId) {
      throw new ForbiddenException(
        'You do not belong to an organization',
      );
    }

    return this.ruleRepository.find({
      where: {
        organization: { id: user.organizationId },
      },
      relations: { organization: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number, user: any) {
    const rule = await this.ruleRepository.findOne({
      where: { id },
      relations: { organization: true },
    });

    if (!rule) {
      throw new NotFoundException('Rule not found');
    }

    this.checkOrganization(rule, user);

    return rule;
  }

  async update(
    id: number,
    dto: UpdateRuleDto,
    user: any,
  ) {
    if (
      user.role !== 'PLATFORM_ADMIN' &&
      user.role !== 'FARM_MANAGER'
    ) {
      throw new ForbiddenException('You cannot update rules');
    }

    const rule = await this.findOne(id, user);

    Object.assign(rule, dto);

    const savedRule = await this.ruleRepository.save(rule);

    await this.auditLogsService.create(
      {
        action: 'UPDATE',
        entityType: 'RULE',
        entityId: savedRule.id,
        description: `Rule "${savedRule.name}" updated`,
        metadata: dto,
      },
      user,
    );

    return savedRule;
  }

  async remove(id: number, user: any) {
    if (
      user.role !== 'PLATFORM_ADMIN' &&
      user.role !== 'FARM_MANAGER'
    ) {
      throw new ForbiddenException('You cannot delete rules');
    }

    const rule = await this.findOne(id, user);

    const ruleId = rule.id;
    const ruleName = rule.name;
    const organizationId = rule.organization.id;

    await this.ruleRepository.remove(rule);

    await this.auditLogsService.create(
      {
        action: 'DELETE',
        entityType: 'RULE',
        entityId: ruleId,
        description: `Rule "${ruleName}" deleted`,
      },
      {
        ...user,
        organizationId,
      },
    );

    return { message: 'Rule deleted successfully' };
  }

  private checkOrganization(rule: Rule, user: any) {
    if (user.role === 'PLATFORM_ADMIN') {
      return;
    }

    if (
      !user.organizationId ||
      rule.organization.id !== user.organizationId
    ) {
      throw new ForbiddenException(
        'You cannot access this rule',
      );
    }
  }
}
