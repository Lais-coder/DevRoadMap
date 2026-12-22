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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { CreateTasksBatchDto } from './dto/create-tasks-batch.dto';
import { ListTasksQueryDto } from './dto/list-tasks-query.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@ApiTags('Tasks')
@ApiBearerAuth()
@Roles('user')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'Lista as atividades do usuário' })
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListTasksQueryDto,
  ) {
    return this.tasksService.findAll(user.id, query);
  }

  @Post()
  @ApiOperation({ summary: 'Cria uma nova atividade' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.create(user.id, dto);
  }

  @Post('batch')
  @ApiOperation({ summary: 'Cria várias atividades de uma vez (tudo ou nada)' })
  createBatch(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTasksBatchDto,
  ) {
    return this.tasksService.createBatch(user.id, dto.tasks);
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
