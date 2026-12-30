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

export class CreateRuleDto {
  @IsString()
  @MaxLength(150)
  name: string;
@IsOptional()
@IsInt()
@Min(1)
@Max(1440)
cooldownMinutes?: number;
  @IsEnum(SensorType)
  sensorType: SensorType;

  @IsString()
  @MaxLength(50)
  metric: string;

  @IsEnum(RuleOperator)
  operator: RuleOperator;

  @IsNumber()
  threshold: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @Min(1)
  organizationId?: number;
}