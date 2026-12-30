import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Zone } from './entities/zone.entity';
import { Farm } from '../farms/entities/farm.entity';

import { ZonesController } from './zones.controller';
import { ZonesService } from './zones.service';

@Module({
  imports: [TypeOrmModule.forFeature([Zone, Farm])],
  controllers: [ZonesController],
  providers: [ZonesService],
})
export class ZonesModule {}