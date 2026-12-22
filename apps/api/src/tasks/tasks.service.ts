import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, StudyTaskStatus } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeOptional(value: string | undefined): string | undefined {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  }

  private async assertTaskOwnership(userId: string, id: string) {
    const task = await this.prisma.studyTask.findFirst({
      where: { id, userId },
    });
    if (!task) {
      throw new NotFoundException('Atividade não encontrada.');
    }
    return task;
  }

  private async assertValidRelations(
    userId: string,
    subjectId?: string,
    topicId?: string,
  ) {
    if (topicId && !subjectId) {
      throw new BadRequestException(
        'Informe a disciplina do conteúdo vinculado.',
      );
    }

    if (subjectId) {
      const subject = await this.prisma.subject.findFirst({
        where: { id: subjectId, userId },
        select: { id: true },
      });
      if (!subject) {
        throw new BadRequestException('Disciplina vinculada inválida.');
      }
    }

    if (topicId) {
      const topic = await this.prisma.topic.findFirst({
        where: { id: topicId, userId },
        select: { id: true, subjectId: true },
      });
      if (!topic) {
        throw new BadRequestException('Conteúdo vinculado inválido.');
      }
      if (subjectId && topic.subjectId !== subjectId) {
        throw new BadRequestException(
          'O conteúdo selecionado não pertence à disciplina informada.',
        );
      }
    }
  }

  async findAll(
    userId: string,
    filters: { date?: string; subjectId?: string; status?: StudyTaskStatus },
  ) {
    return this.prisma.studyTask.findMany({
      where: {
        userId,
        ...(filters.date ? { date: filters.date } : {}),
        ...(filters.subjectId ? { subjectId: filters.subjectId } : {}),
        ...(filters.status ? { status: filters.status } : {}),
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async create(userId: string, dto: CreateTaskDto) {
    const [task] = await this.createBatch(userId, [dto]);
    return task;
  }

  async createBatch(userId: string, dtos: CreateTaskDto[]) {
    const items: Prisma.StudyTaskUncheckedCreateInput[] = [];
    for (const dto of dtos) items.push(await this.buildTask(userId, dto));
    return this.prisma.$transaction(
      items.map((data) => this.prisma.studyTask.create({ data })),
    );
  }

  private async buildTask(userId: string, dto: CreateTaskDto) {
    const subjectId = this.normalizeOptional(dto.subjectId);
    const topicId = this.normalizeOptional(dto.topicId);
    await this.assertValidRelations(userId, subjectId, topicId);

    const status = dto.status ?? StudyTaskStatus.todo;

    return {
      userId,
      subjectId,
      topicId,
      track: dto.track,
      title: dto.title.trim(),
      date: dto.date,
      startTime: dto.startTime,
      durationMinutes: dto.durationMinutes,
      description: this.normalizeOptional(dto.description),
      studyLink: this.normalizeOptional(dto.studyLink),
      status,
      completed: status === StudyTaskStatus.done,
    };
  }

  async update(userId: string, id: string, dto: UpdateTaskDto) {
    const existing = await this.assertTaskOwnership(userId, id);

    const nextSubjectId =
      dto.subjectId !== undefined
        ? this.normalizeOptional(dto.subjectId)
        : (existing.subjectId ?? undefined);
    // Sem disciplina não há conteúdo: limpar a disciplina limpa o conteúdo.
    const clearsTopicWithSubject =
      dto.subjectId !== undefined &&
      !nextSubjectId &&
      dto.topicId === undefined;
    const nextTopicId = clearsTopicWithSubject
      ? undefined
      : dto.topicId !== undefined
        ? this.normalizeOptional(dto.topicId)
        : (existing.topicId ?? undefined);

    await this.assertValidRelations(userId, nextSubjectId, nextTopicId);

    const nextStatus = dto.status ?? existing.status;

    return this.prisma.studyTask.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.date !== undefined ? { date: dto.date } : {}),
        ...(dto.startTime !== undefined ? { startTime: dto.startTime } : {}),
        ...(dto.durationMinutes !== undefined
          ? { durationMinutes: dto.durationMinutes }
          : {}),
        ...(dto.description !== undefined
          ? { description: this.normalizeOptional(dto.description) ?? null }
          : {}),
        ...(dto.studyLink !== undefined
          ? { studyLink: this.normalizeOptional(dto.studyLink) ?? null }
          : {}),
        ...(dto.subjectId !== undefined
          ? { subjectId: nextSubjectId ?? null }
          : {}),
        ...(dto.topicId !== undefined || clearsTopicWithSubject
          ? { topicId: nextTopicId ?? null }
          : {}),
        ...(dto.track !== undefined ? { track: dto.track } : {}),
        status: nextStatus,
        completed: nextStatus === StudyTaskStatus.done,
      },
    });
  }

  async toggle(userId: string, id: string) {
    const existing = await this.assertTaskOwnership(userId, id);
    const nextCompleted = !existing.completed;
    const nextStatus = nextCompleted
      ? StudyTaskStatus.done
      : StudyTaskStatus.todo;

    return this.prisma.studyTask.update({
      where: { id },
      data: {
        completed: nextCompleted,
        status: nextStatus,
      },
    });
  }

  async delete(userId: string, id: string) {
    await this.assertTaskOwnership(userId, id);
    await this.prisma.studyTask.delete({ where: { id } });
    return { deleted: true, id };
  }
}
