import { BadRequestException, Injectable } from '@nestjs/common';
import { StudyTaskStatus } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import type {
  ImportStudiesDto,
  ImportTopicDto,
} from './dto/import-studies.dto';
import { importId } from './import-id';

/** Pais antes dos filhos. Um pai ausente ou em ciclo é descartado. */
function sortByHierarchy(topics: ImportTopicDto[]) {
  const byId = new Map(topics.map((topic) => [topic.id, topic]));
  const sorted = new Map<string, ImportTopicDto & { validParentId?: string }>();

  function visit(topic: ImportTopicDto, path: Set<string>) {
    if (sorted.has(topic.id)) return;
    path.add(topic.id);
    const parent = topic.parentId ? byId.get(topic.parentId) : undefined;
    const isValid =
      parent && parent.subjectId === topic.subjectId && !path.has(parent.id);
    if (isValid) visit(parent, path);
    sorted.set(topic.id, {
      ...topic,
      validParentId: isValid ? parent.id : undefined,
    });
  }

  for (const topic of topics) visit(topic, new Set());
  return [...sorted.values()];
}

@Injectable()
export class StudiesImportService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Leva para a conta os estudos salvos no aparelho, tudo ou nada. O que já
   * foi importado antes é mantido como está.
   */
  async importStudies(userId: string, dto: ImportStudiesDto) {
    const subjectIds = new Map(
      dto.subjects.map(({ id }) => [id, importId(userId, 'subject', id)]),
    );
    const topicIds = new Map(
      dto.topics.map(({ id }) => [id, importId(userId, 'topic', id)]),
    );
    const taskIds = new Map(
      dto.tasks.map(({ id }) => [id, importId(userId, 'task', id)]),
    );
    const topicSubjects = new Map(
      dto.topics.map((topic) => [topic.id, topic.subjectId]),
    );

    if (dto.topics.some((topic) => !subjectIds.has(topic.subjectId))) {
      throw new BadRequestException(
        'Há conteúdos sem a disciplina correspondente.',
      );
    }

    await this.prisma.$transaction([
      this.prisma.subject.createMany({
        skipDuplicates: true,
        data: dto.subjects.map((subject) => ({
          id: subjectIds.get(subject.id)!,
          userId,
          name: subject.name.trim(),
          description: subject.description?.trim() || null,
          color: subject.color,
          tracks: subject.tracks,
          createdAt: subject.createdAt ? new Date(subject.createdAt) : undefined,
        })),
      }),
      this.prisma.topic.createMany({
        skipDuplicates: true,
        data: sortByHierarchy(dto.topics).map((topic) => ({
          id: topicIds.get(topic.id)!,
          userId,
          subjectId: subjectIds.get(topic.subjectId)!,
          parentId: topic.validParentId
            ? topicIds.get(topic.validParentId)
            : null,
          title: topic.title.trim(),
          status: topic.status,
          priority: topic.priority,
          notes: topic.notes?.trim() || null,
          studyLink: topic.studyLink || null,
          createdAt: topic.createdAt ? new Date(topic.createdAt) : undefined,
        })),
      }),
      this.prisma.studyTask.createMany({
        skipDuplicates: true,
        data: dto.tasks.map((task) => {
          const topicMatches =
            task.topicId !== undefined &&
            task.subjectId !== undefined &&
            topicSubjects.get(task.topicId) === task.subjectId;
          return {
            id: taskIds.get(task.id)!,
            userId,
            // A disciplina pode ter sido excluída antes: a atividade fica sem.
            subjectId: subjectIds.get(task.subjectId ?? '') ?? null,
            topicId: topicMatches ? topicIds.get(task.topicId!) : null,
            track: task.track ?? null,
            title: task.title.trim(),
            date: task.date,
            startTime: task.startTime,
            durationMinutes: task.durationMinutes,
            description: task.description?.trim() || null,
            studyLink: task.studyLink || null,
            status: task.status,
            completed: task.status === StudyTaskStatus.done,
          };
        }),
      }),
    ]);

    return {
      subjects: Object.fromEntries(subjectIds),
      topics: Object.fromEntries(topicIds),
      tasks: Object.fromEntries(taskIds),
    };
  }
}
