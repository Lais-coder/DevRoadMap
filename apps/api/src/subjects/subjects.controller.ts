import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';
import { SubjectsService } from './subjects.service';

@ApiTags('Subjects & Topics')
@ApiBearerAuth()
@Roles('user')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('subjects')
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  @Get('topics')
  @ApiOperation({ summary: 'Lista os conteúdos do usuário' })
  @ApiQuery({ name: 'subjectId', required: false })
  findAllTopics(
    @CurrentUser() user: AuthenticatedUser,
    @Query('subjectId') subjectId?: string,
  ) {
    return this.subjectsService.findAllTopics(user.id, subjectId);
  }

  @Patch('topics/:topicId')
  @ApiOperation({ summary: 'Atualiza um conteúdo existente' })
  updateTopic(
    @CurrentUser() user: AuthenticatedUser,
    @Param('topicId') topicId: string,
    @Body() dto: UpdateTopicDto,
  ) {
    return this.subjectsService.updateTopic(user.id, topicId, dto);
  }

  @Delete('topics/:topicId')
  @ApiOperation({ summary: 'Remove um conteúdo e seus subconteúdos' })
  deleteTopic(
    @CurrentUser() user: AuthenticatedUser,
    @Param('topicId') topicId: string,
  ) {
    return this.subjectsService.deleteTopic(user.id, topicId);
  }

  @Get()
  @ApiOperation({ summary: 'Lista todas as disciplinas do usuário' })
  findAllSubjects(@CurrentUser() user: AuthenticatedUser) {
    return this.subjectsService.findAllSubjects(user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Cria uma nova disciplina' })
  createSubject(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateSubjectDto,
  ) {
    return this.subjectsService.createSubject(user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza uma disciplina existente' })
  updateSubject(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateSubjectDto,
  ) {
    return this.subjectsService.updateSubject(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove uma disciplina e seus conteúdos' })
  deleteSubject(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.subjectsService.deleteSubject(user.id, id);
  }

  @Post(':subjectId/topics')
  @ApiOperation({ summary: 'Cria um conteúdo vinculado a uma disciplina' })
  createTopic(
    @CurrentUser() user: AuthenticatedUser,
    @Param('subjectId') subjectId: string,
    @Body() dto: CreateTopicDto,
  ) {
    return this.subjectsService.createTopic(user.id, subjectId, dto);
  }
}
