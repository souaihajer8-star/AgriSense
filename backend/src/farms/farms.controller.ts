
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

import { FarmsService } from './farms.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';

@Controller('farms')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FarmsController {
  constructor(private readonly farmsService: FarmsService) {}

  @Get()
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER, UserRole.OPERATOR)
  findAll(@CurrentUser() user: any) {
    return this.farmsService.findAll(user);
  }

  @Get(':id')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER, UserRole.OPERATOR)
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    return this.farmsService.findOne(id, user);
  }

  @Post()
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER)
  create(
    @Body() dto: CreateFarmDto,
    @CurrentUser() user: any,
  ) {
    return this.farmsService.create(dto, user);
  }

  @Patch(':id')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFarmDto,
    @CurrentUser() user: any,
  ) {
    return this.farmsService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    return this.farmsService.remove(id, user);
  }
}
