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
import { StudyTaskStatus } from '@prisma/client';

import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'Lista as atividades do usuário' })
  @ApiQuery({ name: 'date', required: false })
  @ApiQuery({ name: 'subjectId', required: false })
  @ApiQuery({ name: 'status', required: false, enum: StudyTaskStatus })
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('date') date?: string,
    @Query('subjectId') subjectId?: string,
    @Query('status') status?: StudyTaskStatus,
  ) {
    return this.tasksService.findAll(user.id, { date, subjectId, status });
  }

  @Post()
  @ApiOperation({ summary: 'Cria uma nova atividade' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.create(user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza uma atividade existente' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(user.id, id, dto);
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Alterna a conclusão da atividade' })
  toggle(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.tasksService.toggle(user.id, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove uma atividade' })
  delete(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.tasksService.delete(user.id, id);
  }
}
