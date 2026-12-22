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
import { CreateEssayDto } from './dto/create-essay.dto';
import { UpdateEssayDto } from './dto/update-essay.dto';
import { EssaysService } from './essays.service';

@ApiTags('Essays')
@ApiBearerAuth()
@Roles('user')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('essays')
export class EssaysController {
  constructor(private readonly essaysService: EssaysService) {}

  @Get()
  @ApiOperation({ summary: 'Lista as redações do usuário' })
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.essaysService.findAll(user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Cria uma redação' })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateEssayDto) {
    return this.essaysService.create(user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza uma redação' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateEssayDto,
  ) {
    return this.essaysService.update(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove uma redação' })
  delete(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.essaysService.delete(user.id, id);
  }
}
