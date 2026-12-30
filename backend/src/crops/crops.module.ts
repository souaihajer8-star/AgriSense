import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Crop } from './entities/crop.entity';
import { Zone } from '../zones/entities/zone.entity';

import { CropsController } from './crops.controller';
import { CropsService } from './crops.service';

@Module({
  imports: [TypeOrmModule.forFeature([Crop, Zone])],
  controllers: [CropsController],
  providers: [CropsService],
  exports: [CropsService],
})
export class CropsModule {}