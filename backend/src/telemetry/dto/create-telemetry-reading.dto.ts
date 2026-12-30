import {
  IsInt,
  IsNumber,
  IsString,
  IsOptional,
  Min,
  MaxLength,
  IsDateString,
} from 'class-validator';

export class CreateTelemetryReadingDto {
  @IsInt()
  @Min(1)
  sensorId: number;

  @IsNumber()
  value: number;

  @IsString()
  @MaxLength(20)
  unit: string;

  @IsOptional()
  @IsDateString()
  recordedAt?: string;
}