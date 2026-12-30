
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import { ZonesService } from './zones.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import { CreateZoneDto } from './dto/create-zone.dto';
import { UpdateZoneDto } from './dto/update-zone.dto';

@Controller('zones')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ZonesController {
  constructor(private readonly zonesService: ZonesService) {}

  @Get()
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER, UserRole.OPERATOR)
  findAll(@CurrentUser() user: any) {
    return this.zonesService.findAll(user);
  }

  @Get(':id')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER, UserRole.OPERATOR)
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    return this.zonesService.findOne(id, user);
  }

  @Post()
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER)
  create(@Body() dto: CreateZoneDto, @CurrentUser() user: any) {
    return this.zonesService.create(dto, user);
  }

  @Patch(':id')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateZoneDto,
    @CurrentUser() user: any,
  ) {
    return this.zonesService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.zonesService.remove(id, user);
  }
}
