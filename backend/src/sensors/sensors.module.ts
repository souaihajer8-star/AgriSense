
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Sensor } from './entities/sensor.entity';
import { Zone } from '../zones/entities/zone.entity';

import { SensorsController } from './sensors.controller';
import { SensorsService } from './sensors.service';

@Module({
  imports: [TypeOrmModule.forFeature([Sensor, Zone])],
  controllers: [SensorsController],
  providers: [SensorsService],
})
export class SensorsModule {}
