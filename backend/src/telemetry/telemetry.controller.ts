import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import { TelemetryService } from './telemetry.service';
import { CreateTelemetryReadingDto } from './dto/create-telemetry-reading.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('telemetry')
@UseGuards(JwtAuthGuard)
export class TelemetryController {
  constructor(
    private readonly telemetryService: TelemetryService,
  ) {}

  @Post()
  create(
    @Body() dto: CreateTelemetryReadingDto,
    @CurrentUser() user: any,
  ) {
    return this.telemetryService.create(dto, user);
  }

  @Get('sensor/:sensorId')
  findBySensor(
    @Param('sensorId', ParseIntPipe) sensorId: number,
    @CurrentUser() user: any,
  ) {
    return this.telemetryService.findBySensor(sensorId, user);
  }
  @Get()
findAll(@CurrentUser() user: any) {
  return this.telemetryService.findAll(user);
}
}