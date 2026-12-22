import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeOptional(value: string | undefined): string | undefined {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  }

  private async assertSubjectOwnership(userId: string, subjectId: string) {
    const subject = await this.prisma.subject.findFirst({
      where: { id: subjectId, userId },
    });
    if (!subject) {
      throw new NotFoundException('Disciplina não encontrada.');
    }
    return subject;
  }

  private async assertTopicOwnership(userId: string, topicId: string) {
    const topic = await this.prisma.topic.findFirst({
      where: { id: topicId, userId },
    });
    if (!topic) {
      throw new NotFoundException('Conteúdo não encontrado.');
    }
    return topic;
  }

  private async assertValidParentTopic(
    userId: string,
    subjectId: string,
    parentId: string,
    selfTopicId?: string,
  ) {
    if (selfTopicId && parentId === selfTopicId) {
      throw new BadRequestException(
        'Um conteúdo não pode ser pai de si mesmo.',
      );
    }

    const parent = await this.prisma.topic.findFirst({
      where: { id: parentId, userId, subjectId },
      select: { id: true, parentId: true },
    });

    if (!parent) {
      throw new BadRequestException(
        'Conteúdo pai inválido para esta disciplina.',
      );
    }

    if (selfTopicId) {
      await this.assertNoHierarchyCycle(userId, parent.parentId, selfTopicId);
    }
  }

  /**
   * Sobe pelos ancestrais do novo pai. Se encontrar o próprio conteúdo,
   * a mudança criaria um ciclo (ex.: A → B → A).
   */
  private async assertNoHierarchyCycle(
    userId: string,
    startAncestorId: string | null,
    selfTopicId: string,
  ) {
    const visited = new Set<string>();
    let currentId = startAncestorId;

    while (currentId && !visited.has(currentId)) {
      if (currentId === selfTopicId) {
        throw new BadRequestException(
          'Um conteúdo não pode ficar abaixo de um dos próprios subconteúdos.',
        );
      }
      visited.add(currentId);

      const ancestor = await this.prisma.topic.findFirst({
        where: { id: currentId, userId },
        select: { parentId: true },
      });
      currentId = ancestor?.parentId ?? null;
    }
  }

  async findAllSubjects(userId: string) {
    return this.prisma.subject.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async createSubject(userId: string, dto: CreateSubjectDto) {
    return this.prisma.subject.create({
      data: {
        userId,
        name: dto.name.trim(),
        description: this.normalizeOptional(dto.description),
        color: dto.color,
        tracks: dto.tracks ?? [],
      },
    });
  }

  async updateSubject(userId: string, id: string, dto: UpdateSubjectDto) {
    await this.assertSubjectOwnership(userId, id);

    return this.prisma.subject.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.description !== undefined
          ? { description: this.normalizeOptional(dto.description) ?? null }
          : {}),
        ...(dto.color !== undefined ? { color: dto.color } : {}),
        ...(dto.tracks ? { tracks: dto.tracks } : {}),
      },
    });
  }

  async deleteSubject(userId: string, id: string) {
    await this.assertSubjectOwnership(userId, id);
    await this.prisma.subject.delete({ where: { id } });
    return { deleted: true, id };
  }

  async findAllTopics(userId: string, subjectId?: string) {
    if (subjectId) {
      await this.assertSubjectOwnership(userId, subjectId);
    }

    return this.prisma.topic.findMany({
      where: {
        userId,
        ...(subjectId ? { subjectId } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async createTopic(userId: string, subjectId: string, dto: CreateTopicDto) {
    await this.assertSubjectOwnership(userId, subjectId);

    const parentId = this.normalizeOptional(dto.parentId);
    if (parentId) {
      await this.assertValidParentTopic(userId, subjectId, parentId);
    }

    return this.prisma.topic.create({
      data: {
        userId,
        subjectId,
        parentId,
        title: dto.title.trim(),
        status: dto.status ?? 'not_started',
        priority: dto.priority ?? 'medium',
        notes: this.normalizeOptional(dto.notes),
        studyLink: this.normalizeOptional(dto.studyLink),
      },
    });
  }

  async updateTopic(userId: string, topicId: string, dto: UpdateTopicDto) {
    const existing = await this.assertTopicOwnership(userId, topicId);

    let nextParentId: string | null | undefined = undefined;
    if (dto.parentId !== undefined) {
      const normalizedParent = this.normalizeOptional(dto.parentId);
      if (normalizedParent) {
        await this.assertValidParentTopic(
          userId,
          existing.subjectId,
          normalizedParent,
          topicId,
        );
        nextParentId = normalizedParent;
      } else {
        nextParentId = null;
      }
    }

    return this.prisma.topic.update({
      where: { id: topicId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(nextParentId !== undefined ? { parentId: nextParentId } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.priority !== undefined ? { priority: dto.priority } : {}),
        ...(dto.notes !== undefined
          ? { notes: this.normalizeOptional(dto.notes) ?? null }
          : {}),
        ...(dto.studyLink !== undefined
          ? { studyLink: this.normalizeOptional(dto.studyLink) ?? null }
          : {}),
      },
    });
  }

  async deleteTopic(userId: string, topicId: string) {
    await this.assertTopicOwnership(userId, topicId);

    // Os subconteúdos saem junto, em todos os níveis.
    const topics = await this.prisma.topic.findMany({
      where: { userId },
      select: { id: true, parentId: true },
    });
    const ids = new Set([topicId]);
    let previousSize = 0;
    while (ids.size > previousSize) {
      previousSize = ids.size;
      for (const topic of topics) {
        if (topic.parentId && ids.has(topic.parentId)) ids.add(topic.id);
      }
    }

    await this.prisma.topic.deleteMany({
      where: { userId, id: { in: [...ids] } },
    });
    return { deleted: true, id: topicId };
  }
}
