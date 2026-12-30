
import {
  Injectable,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AuditLog } from './entities/audit-log.entity';

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepository: Repository<AuditLog>,
  ) {}

  async create(
    data: {
      action: string;
      entityType: string;
      entityId?: number;
      description?: string;
      metadata?: Record<string, any>;
    },
    user: any,
    ipAddress?: string,
  ) {
    const userId = user.userId ?? user.id;
    const organizationId = user.organizationId;

    const log = this.auditRepository.create({
      user: userId ? { id: userId } as any : null,
      organization: organizationId
        ? { id: organizationId } as any
        : null,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId ?? null,
      description: data.description ?? null,
      metadata: data.metadata ?? null,
      ipAddress: ipAddress ?? null,
    });

    return this.auditRepository.save(log);
  }

  async findAll(user: any) {
    const query = this.auditRepository
      .createQueryBuilder('log')
      .leftJoin('log.user', 'user')
      .addSelect([
        'user.id',
        'user.fullName',
        'user.email',
        'user.role',
      ])
      .leftJoinAndSelect('log.organization', 'organization')
      .orderBy('log.createdAt', 'DESC');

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

    return query.take(500).getMany();
  }
}
