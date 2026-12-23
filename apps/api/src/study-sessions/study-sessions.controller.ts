import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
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
import { CreateStudySessionDto } from './dto/create-study-session.dto';
import { StudySessionsService } from './study-sessions.service';

@ApiTags('Study sessions')
@ApiBearerAuth()
@Roles('user')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('study-sessions')
export class StudySessionsController {
  constructor(private readonly studySessionsService: StudySessionsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista o tempo de estudo registrado' })
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.studySessionsService.findAll(user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Registra uma sessão do modo estudo' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateStudySessionDto,
  ) {
    return this.studySessionsService.create(user.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove uma sessão de estudo' })
  delete(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.studySessionsService.delete(user.id, id);
  }
}
