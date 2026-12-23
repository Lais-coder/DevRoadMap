import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SaveSettingsDto } from './dto/save-settings.dto';
import { SettingsService } from './settings.service';

@ApiTags('Settings')
@ApiBearerAuth()
@Roles('user')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Aparência salva na conta' })
  find(@CurrentUser() user: AuthenticatedUser) {
    return this.settingsService.find(user.id);
  }

  @Put()
  @ApiOperation({ summary: 'Salva a aparência na conta' })
  save(@CurrentUser() user: AuthenticatedUser, @Body() dto: SaveSettingsDto) {
    return this.settingsService.save(user.id, dto);
  }
}
