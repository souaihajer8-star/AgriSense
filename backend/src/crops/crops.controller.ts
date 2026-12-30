import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
  DefaultValuePipe,
  ParseBoolPipe,
} from '@nestjs/common';

import { CropsService } from './crops.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import { UserRole } from '../users/entities/user.entity';

import { CreateCropDto } from './dto/create-crop.dto';
import { UpdateCropDto } from './dto/update-crop.dto';

@Controller('crops')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CropsController {
  constructor(private readonly cropsService: CropsService) {}

  @Get()
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER, UserRole.OPERATOR)
  findAll(
    @CurrentUser() user: any,
    @Query(
      'includeArchived',
      new DefaultValuePipe(false),
      ParseBoolPipe,
    )
    includeArchived: boolean,
  ) {
    return this.cropsService.findAll(user, includeArchived);
  }

  @Get(':id')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER, UserRole.OPERATOR)
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    return this.cropsService.findOne(id, user);
  }

  @Post()
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER)
  create(
    @Body() dto: CreateCropDto,
    @CurrentUser() user: any,
  ) {
    return this.cropsService.create(dto, user);
  }

  @Patch(':id')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCropDto,
    @CurrentUser() user: any,
  ) {
    return this.cropsService.update(id, dto, user);
  }

  @Patch(':id/archive')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER)
  archive(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    return this.cropsService.archive(id, user);
  }

  @Patch(':id/restore')
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.FARM_MANAGER)
  restore(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    return this.cropsService.restore(id, user);
  }
}
