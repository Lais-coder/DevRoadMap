import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateSavedLinkDto } from './dto/create-saved-link.dto';
import { UpdateSavedLinkDto } from './dto/update-saved-link.dto';
import { SavedLinksService } from './saved-links.service';

@ApiTags('Saved links')
@ApiBearerAuth()
@Roles('user')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('saved-links')
export class SavedLinksController {
  constructor(private readonly savedLinksService: SavedLinksService) {}

  @Get()
  @ApiOperation({ summary: 'Lista os links salvos do usuário' })
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.savedLinksService.findAll(user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Cria um link' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateSavedLinkDto,
  ) {
    return this.savedLinksService.create(user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um link' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateSavedLinkDto,
  ) {
    return this.savedLinksService.update(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove um link' })
  delete(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.savedLinksService.delete(user.id, id);
  }
}
