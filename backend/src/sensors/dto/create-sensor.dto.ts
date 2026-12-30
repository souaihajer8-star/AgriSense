
import {
  IsEnum,
  IsInt,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { SensorType } from '../entities/sensor.entity';

export class CreateSensorDto {
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  name: string;

  @IsString()
  @MaxLength(100)
  serialNumber: string;

  @IsEnum(SensorType)
  type: SensorType;

  @IsInt()
  zoneId: number;
}
