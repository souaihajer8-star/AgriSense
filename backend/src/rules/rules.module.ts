
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Rule } from './entities/rule.entity';
import { RulesController } from './rules.controller';
import { RulesService } from './rules.service';
import { Organization } from '../organizations/entities/organization.entity';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Rule, Organization]),
    AuditLogsModule,
  ],
  controllers: [RulesController],
  providers: [RulesService],
  exports: [RulesService],
})
export class RulesModule {}
