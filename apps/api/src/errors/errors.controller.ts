import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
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
import {
  CreateErrorQuestionDto,
  MasteryDto,
  RecordReviewDto,
  SaveCorrectionDto,
  UpdateErrorQuestionDto,
} from './dto/error-question.dto';
import {
  CreateMonthlyGoalDto,
  UpdateMonthlyGoalDto,
} from './dto/monthly-goal.dto';
import { ErrorsService } from './errors.service';

@ApiTags('Error notebook')
@ApiBearerAuth()
@Roles('user')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('errors')
export class ErrorsController {
  constructor(private readonly errorsService: ErrorsService) {}

  // As rotas de metas vêm antes de `:id`.
  @Get('goals')
  @ApiOperation({ summary: 'Lista as metas mensais' })
  findGoals(@CurrentUser() user: AuthenticatedUser) {
    return this.errorsService.findGoals(user.id);
  }

  @Post('goals')
  @ApiOperation({ summary: 'Cria uma meta mensal' })
  createGoal(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateMonthlyGoalDto,
  ) {
    return this.errorsService.createGoal(user.id, dto);
  }

  @Patch('goals/:goalId')
  @ApiOperation({ summary: 'Marca ou desmarca uma meta' })
  updateGoal(
    @CurrentUser() user: AuthenticatedUser,
    @Param('goalId') goalId: string,
    @Body() dto: UpdateMonthlyGoalDto,
  ) {
    return this.errorsService.updateGoal(user.id, goalId, dto);
  }

  @Delete('goals/:goalId')
  @ApiOperation({ summary: 'Remove uma meta' })
  deleteGoal(
    @CurrentUser() user: AuthenticatedUser,
    @Param('goalId') goalId: string,
  ) {
    return this.errorsService.deleteGoal(user.id, goalId);
  }

  @Get()
  @ApiOperation({ summary: 'Lista as questões do caderno, com as revisões' })
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.errorsService.findAll(user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Registra uma questão' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateErrorQuestionDto,
  ) {
    return this.errorsService.create(user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edita o registro da questão' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateErrorQuestionDto,
  ) {
    return this.errorsService.update(user.id, id, dto);
  }

  @Put(':id/correction')
  @ApiOperation({
    summary: 'Salva a correção; ao concluir, agenda as revisões',
  })
  saveCorrection(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: SaveCorrectionDto,
  ) {
    return this.errorsService.saveCorrection(user.id, id, dto);
  }

  @Post(':id/reviews/:reviewId')
  @HttpCode(200)
  @ApiOperation({ summary: 'Registra o resultado de uma revisão' })
  recordReview(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Param('reviewId') reviewId: string,
    @Body() dto: RecordReviewDto,
  ) {
    return this.errorsService.recordReview(user.id, id, reviewId, dto);
  }

  @Put(':id/mastery')
  @ApiOperation({ summary: 'Atualiza os critérios de domínio' })
  updateMastery(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: MasteryDto,
  ) {
    return this.errorsService.updateMastery(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove uma questão e suas revisões' })
  delete(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.errorsService.delete(user.id, id);
  }
}
