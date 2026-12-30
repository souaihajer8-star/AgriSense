import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import { AlertsService } from './alerts.service';
import { UpdateAlertStatusDto } from './dto/update-alert-status.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('alerts')
@UseGuards(JwtAuthGuard)
export class AlertsController {
  constructor(
    private readonly alertsService: AlertsService,
  ) {}

  @Get()
  findAll(@CurrentUser() user: any) {
    return this.alertsService.findAll(user);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAlertStatusDto,
    @CurrentUser() user: any,
  ) {
    return this.alertsService.updateStatus(id, dto, user);
  }
}