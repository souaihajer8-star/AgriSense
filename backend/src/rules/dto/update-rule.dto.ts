import {
  IsString,
  IsEnum,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsInt,
  Min,
  Max,
  MaxLength,
} from 'class-validator';
import { SensorType } from '../../sensors/entities/sensor.entity';
import { RuleOperator } from '../entities/rule.entity';

export class UpdateRuleDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  name?: string;
  @IsOptional()
@IsInt()
@Min(1)
@Max(1440)
cooldownMinutes?: number;

  @IsOptional()
  @IsEnum(SensorType)
  sensorType?: SensorType;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  metric?: string;

  @IsOptional()
  @IsEnum(RuleOperator)
  operator?: RuleOperator;

  @IsOptional()
  @IsNumber()
  threshold?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}