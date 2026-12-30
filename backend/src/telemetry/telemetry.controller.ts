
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
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('telemetry')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TelemetryController {
  constructor(
    private readonly telemetryService: TelemetryService,
  ) {}

  @Post()
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER, UserRole.OPERATOR)
  create(
    @Body() dto: CreateTelemetryReadingDto,
    @CurrentUser() user: any,
  ) {
    return this.telemetryService.create(dto, user);
  }

  @Get('sensor/:sensorId')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER, UserRole.OPERATOR)
  findBySensor(
    @Param('sensorId', ParseIntPipe) sensorId: number,
    @CurrentUser() user: any,
  ) {
    return this.telemetryService.findBySensor(sensorId, user);
  }

  @Get()
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER, UserRole.OPERATOR)
  findAll(@CurrentUser() user: any) {
    return this.telemetryService.findAll(user);
  }
}
