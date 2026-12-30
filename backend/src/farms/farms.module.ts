
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Farm } from './entities/farm.entity';
import { Organization } from '../organizations/entities/organization.entity';

import { FarmsController } from './farms.controller';
import { FarmsService } from './farms.service';

@Module({
  imports: [TypeOrmModule.forFeature([Farm, Organization])],
  controllers: [FarmsController],
  providers: [FarmsService],
})
export class FarmsModule {}
