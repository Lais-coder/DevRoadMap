import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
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
import {
  addDays,
  buildReviewCycle,
  isPlausibleToday,
  needsCorrection,
  resolveReview,
} from './error-schedule';

const WITH_REVIEWS = {
  reviews: {
    select: {
      id: true,
      cycle: true,
      stage: true,
      scheduledDate: true,
      completedAt: true,
      result: true,
    },
    orderBy: [{ cycle: 'asc' }, { scheduledDate: 'asc' }],
  },
} satisfies Prisma.ErrorQuestionInclude;

/** `undefined` mantém o valor atual; vazio ou `null` limpa. */
function optionalText(value: string | null | undefined) {
  return value === undefined ? undefined : value?.trim() || null;
}

/**
 * Serializa quem numera questões do mesmo usuário (cadastro e importação),
 * sem bloquear outras gravações dele.
 */
export async function lockUserNumbering(
  tx: Prisma.TransactionClient,
  userId: string,
) {
  await tx.$queryRaw`SELECT "id" FROM "users" WHERE "id" = ${userId} FOR NO KEY UPDATE`;
}

@Injectable()
export class ErrorsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Trava a questão, para dois aparelhos não registrarem a mesma revisão. */
  private async lockQuestion(
    tx: Prisma.TransactionClient,
    userId: string,
    id: string,
  ) {
    await tx.$queryRaw`SELECT "id" FROM "error_questions" WHERE "id" = ${id} AND "userId" = ${userId} FOR UPDATE`;
    const question = await tx.errorQuestion.findFirst({
      where: { id, userId },
      include: WITH_REVIEWS,
    });
    if (!question) throw new NotFoundException('Questão não encontrada.');
    return question;
  }

  private assertToday(today: string) {
    if (!isPlausibleToday(today, new Date())) {
      throw new BadRequestException(
        'A data do aparelho parece incorreta. Ajuste o relógio e tente de novo.',
      );
    }
  }

  private async assertValidRelations(
    tx: Prisma.TransactionClient,
    userId: string,
    subjectId: string | null,
    topicId: string | null,
  ) {
    if (topicId) {
      const topic = await tx.topic.findFirst({
        where: { id: topicId, userId, subjectId: subjectId ?? '' },
        select: { id: true },
      });
      if (!topic) {
        throw new BadRequestException(
          'O conteúdo selecionado não pertence à disciplina informada.',
        );
      }
    } else if (subjectId) {
      const subject = await tx.subject.findFirst({
        where: { id: subjectId, userId },
        select: { id: true },
      });
      if (!subject) {
        throw new BadRequestException('Disciplina vinculada inválida.');
      }
    }
  }

  findAll(userId: string) {
    return this.prisma.errorQuestion.findMany({
      where: { userId },
      include: WITH_REVIEWS,
      orderBy: { number: 'desc' },
    });
  }

  create(userId: string, dto: CreateErrorQuestionDto) {
    const subjectId = dto.subjectId || null;
    const topicId = dto.topicId || null;
    return this.prisma.$transaction(async (tx) => {
      await this.assertValidRelations(tx, userId, subjectId, topicId);
      await lockUserNumbering(tx, userId);
      const last = await tx.errorQuestion.aggregate({
        where: { userId },
        _max: { number: true },
      });
      return tx.errorQuestion.create({
        data: {
          userId,
          number: (last._max.number ?? 0) + 1,
          title: dto.title.trim(),
          kind: dto.kind,
          track: dto.track,
          source: optionalText(dto.source),
          subjectId,
          topicId,
          contentLabel: optionalText(dto.contentLabel),
          category: dto.category,
          studyLink: optionalText(dto.studyLink),
        },
        include: WITH_REVIEWS,
      });
    });
  }

  update(userId: string, id: string, dto: UpdateErrorQuestionDto) {
    return this.prisma.$transaction(async (tx) => {
      const current = await this.lockQuestion(tx, userId, id);
      const subjectId =
        dto.subjectId === undefined ? current.subjectId : dto.subjectId || null;
      const topicId =
        dto.topicId === undefined ? current.topicId : dto.topicId || null;
      const contentLabel =
        optionalText(dto.contentLabel) === undefined
          ? current.contentLabel
          : optionalText(dto.contentLabel);
      const category =
        dto.category === undefined ? current.category : dto.category;
      await this.assertValidRelations(tx, userId, subjectId, topicId);

      // Depois de corrigida, a questão mantém diagnóstico e conteúdo.
      if (current.correctedAt && !category) {
        throw new BadRequestException('Informe o motivo do erro.');
      }
      if (current.correctedAt && !topicId && !contentLabel) {
        throw new BadRequestException('Informe o conteúdo cobrado na questão.');
      }

      return tx.errorQuestion.update({
        where: { id },
        data: {
          title: dto.title?.trim(),
          kind: dto.kind,
          track: dto.track,
          source: optionalText(dto.source),
          subjectId,
          topicId,
          contentLabel,
          category,
          studyLink: optionalText(dto.studyLink),
        },
        include: WITH_REVIEWS,
      });
    });
  }

  saveCorrection(userId: string, id: string, dto: SaveCorrectionDto) {
    this.assertToday(dto.today);
    return this.prisma.$transaction(async (tx) => {
      const current = await this.lockQuestion(tx, userId, id);
      const correction = {
        category: dto.category ?? null,
        contentLabel: dto.contentLabel?.trim() || null,
        mistakeNotes: dto.mistakeNotes?.trim() || null,
        correctionNotes: dto.correctionNotes?.trim() || null,
        theoryReviewed: dto.theoryReviewed,
        learningNotes: dto.learningNotes?.trim() || null,
        preventionNotes: dto.preventionNotes?.trim() || null,
      };

      if (dto.complete) {
        const missing = [
          !correction.category && 'motivo do erro',
          !current.topicId && !correction.contentLabel && 'conteúdo cobrado',
          !correction.mistakeNotes && 'análise da resposta',
          !correction.correctionNotes && 'resolução correta',
          !correction.learningNotes && 'aprendizado',
          !correction.preventionNotes && 'estratégia',
        ].filter(Boolean);
        if (missing.length > 0) {
          throw new BadRequestException(
            `Para concluir, preencha: ${missing.join(', ')}.`,
          );
        }
      }

      if (!dto.complete || !needsCorrection(current.status)) {
        return tx.errorQuestion.update({
          where: { id },
          data: correction,
          include: WITH_REVIEWS,
        });
      }

      const cycle =
        current.reviews.reduce((max, item) => Math.max(max, item.cycle), 0) + 1;
      await tx.errorReview.deleteMany({
        where: { questionId: id, completedAt: null },
      });
      await tx.errorReview.createMany({
        data: buildReviewCycle(cycle, dto.today).map((review) => ({
          ...review,
          userId,
          questionId: id,
        })),
      });
      return tx.errorQuestion.update({
        where: { id },
        data: {
          ...correction,
          status: 'studying',
          correctedAt: new Date(),
          canExplain: false,
          solvesSimilar: false,
        },
        include: WITH_REVIEWS,
      });
    });
  }

  recordReview(
    userId: string,
    id: string,
    reviewId: string,
    dto: RecordReviewDto,
  ) {
    this.assertToday(dto.today);
    return this.prisma.$transaction(async (tx) => {
      const current = await this.lockQuestion(tx, userId, id);
      const [review, ...upcoming] = current.reviews
        .filter((item) => !item.completedAt)
        .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
      if (!review || review.id !== reviewId) {
        throw new ConflictException('Esta revisão já foi registrada.');
      }
      if (review.scheduledDate > dto.today) {
        throw new BadRequestException(
          'Esta revisão ainda não está na data programada.',
        );
      }

      const outcome = resolveReview(review, dto.result, dto.today);
      await tx.errorReview.update({
        where: { id: review.id },
        data: { completedAt: new Date(), result: dto.result },
      });

      if (outcome.leavesSchedule) {
        await tx.errorReview.deleteMany({
          where: { questionId: id, completedAt: null },
        });
      } else if (outcome.shift !== 0) {
        for (const item of upcoming) {
          await tx.errorReview.update({
            where: { id: item.id },
            data: { scheduledDate: addDays(item.scheduledDate, outcome.shift) },
          });
        }
      }
      if (outcome.retryDate) {
        await tx.errorReview.create({
          data: {
            userId,
            questionId: id,
            cycle: review.cycle,
            stage: review.stage,
            scheduledDate: outcome.retryDate,
          },
        });
      }

      return tx.errorQuestion.update({
        where: { id },
        data: {
          status: outcome.status,
          correctedAt: outcome.leavesSchedule ? null : undefined,
          canExplain: !outcome.leavesSchedule && dto.canExplain,
          solvesSimilar: !outcome.leavesSchedule && dto.solvesSimilar,
        },
        include: WITH_REVIEWS,
      });
    });
  }

  updateMastery(userId: string, id: string, dto: MasteryDto) {
    return this.prisma.$transaction(async (tx) => {
      const current = await this.lockQuestion(tx, userId, id);
      if (current.status !== 'recovered') {
        throw new BadRequestException(
          'Só dá para confirmar o domínio depois de recuperar a questão.',
        );
      }
      return tx.errorQuestion.update({
        where: { id },
        data: { canExplain: dto.canExplain, solvesSimilar: dto.solvesSimilar },
        include: WITH_REVIEWS,
      });
    });
  }

  async delete(userId: string, id: string) {
    const { count } = await this.prisma.errorQuestion.deleteMany({
      where: { id, userId },
    });
    if (count === 0) throw new NotFoundException('Questão não encontrada.');
    return { deleted: true, id };
  }

  findGoals(userId: string) {
    return this.prisma.monthlyGoal.findMany({
      where: { userId },
      // O modelo não tem data de criação; o id (cuid) segue a ordem.
      orderBy: [{ month: 'asc' }, { id: 'asc' }],
    });
  }

  createGoal(userId: string, dto: CreateMonthlyGoalDto) {
    return this.prisma.monthlyGoal.create({
      data: {
        userId,
        track: dto.track,
        month: dto.month,
        text: dto.text.trim(),
      },
    });
  }

  async updateGoal(userId: string, id: string, dto: UpdateMonthlyGoalDto) {
    const goal = await this.prisma.monthlyGoal.findFirst({
      where: { id, userId },
      select: { id: true },
    });
    if (!goal) throw new NotFoundException('Meta não encontrada.');
    return this.prisma.monthlyGoal.update({
      where: { id },
      data: { done: dto.done },
    });
  }

  async deleteGoal(userId: string, id: string) {
    const { count } = await this.prisma.monthlyGoal.deleteMany({
      where: { id, userId },
    });
    if (count === 0) throw new NotFoundException('Meta não encontrada.');
    return { deleted: true, id };
  }
}
