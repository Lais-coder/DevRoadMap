import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, StudyTaskStatus } from '@prisma/client';

import { lockUserNumbering } from '../errors/errors.service';
import { PrismaService } from '../prisma/prisma.service';
import type { ImportQuestionDto } from './dto/import-notebook.dto';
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

    const essays = dto.essays ?? [];
    const questions = dto.questions ?? [];
    const goals = dto.goals ?? [];
    const essayIds = new Map(
      essays.map(({ id }) => [id, importId(userId, 'essay', id)]),
    );
    const questionIds = new Map(
      questions.map(({ id }) => [id, importId(userId, 'question', id)]),
    );
    const goalIds = new Map(
      goals.map(({ id }) => [id, importId(userId, 'goal', id)]),
    );

    await this.prisma.$transaction(async (tx) => {
      await tx.subject.createMany({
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
      });
      await tx.topic.createMany({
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
      });
      await tx.studyTask.createMany({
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
      });
      await tx.essay.createMany({
        skipDuplicates: true,
        data: essays.map((essay) => ({
          id: essayIds.get(essay.id)!,
          userId,
          theme: essay.theme.trim(),
          area: essay.area,
          track: essay.track ?? null,
          status: essay.status,
          score: essay.score ?? null,
          feedback: essay.feedback?.trim() || null,
          createdAt: essay.createdAt ? new Date(essay.createdAt) : undefined,
        })),
      });
      await tx.monthlyGoal.createMany({
        skipDuplicates: true,
        data: goals.map((goal) => ({
          id: goalIds.get(goal.id)!,
          userId,
          track: goal.track ?? null,
          month: goal.month,
          text: goal.text.trim(),
          done: goal.done,
        })),
      });
      await this.importQuestions(tx, userId, questions, {
        questions: questionIds,
        subjects: subjectIds,
        topics: topicIds,
      });
    }, { timeout: 30_000 });

    return {
      subjects: Object.fromEntries(subjectIds),
      topics: Object.fromEntries(topicIds),
      tasks: Object.fromEntries(taskIds),
      essays: Object.fromEntries(essayIds),
      questions: Object.fromEntries(questionIds),
      goals: Object.fromEntries(goalIds),
    };
  }

  private async importQuestions(
    tx: Prisma.TransactionClient,
    userId: string,
    questions: ImportQuestionDto[],
    ids: Record<'questions' | 'subjects' | 'topics', Map<string, string>>,
  ) {
    if (questions.length === 0) return;
    await lockUserNumbering(tx, userId);

    const existing = await tx.errorQuestion.findMany({
      where: { userId },
      select: { id: true, number: true },
    });
    const existingIds = new Set(existing.map((item) => item.id));
    const usedNumbers = new Set(existing.map((item) => item.number));
    // Um id repetido na lista entra uma vez só.
    const pending = [
      ...new Map(questions.map((item) => [item.id, item])).values(),
    ]
      .filter((item) => !existingIds.has(ids.questions.get(item.id)!))
      .sort((a, b) => a.number - b.number);
    let lastNumber = Math.max(
      0,
      ...usedNumbers,
      ...pending.map((item) => item.number),
    );

    // O vínculo pode ser um id local ou o de um item que já está na conta.
    const topics = await tx.topic.findMany({
      where: { userId },
      select: { id: true, subjectId: true },
    });
    const topicSubjects = new Map(topics.map((t) => [t.id, t.subjectId]));
    const subjects = await tx.subject.findMany({
      where: { userId },
      select: { id: true },
    });
    const ownSubjects = new Set(subjects.map((item) => item.id));

    await tx.errorQuestion.createMany({
      data: pending.map((question) => {
        const { subjectId = '', topicId = '' } = question;
        const subject = ids.subjects.get(subjectId) ?? subjectId;
        const topic = ids.topics.get(topicId) ?? topicId;
        const hasSubject = ownSubjects.has(subject);
        // Mantém o número da questão, a não ser que a conta já o use.
        const isFree = question.number > 0 && !usedNumbers.has(question.number);
        const number = isFree ? question.number : ++lastNumber;
        usedNumbers.add(number);
        return {
          id: ids.questions.get(question.id)!,
          userId,
          number,
          title: question.title.trim(),
          kind: question.kind,
          status: question.status,
          category: question.category ?? null,
          track: question.track ?? null,
          subjectId: hasSubject ? subject : null,
          topicId:
            hasSubject && topicSubjects.get(topic) === subject ? topic : null,
          source: question.source?.trim() || null,
          contentLabel: question.contentLabel?.trim() || null,
          studyLink: question.studyLink || null,
          mistakeNotes: question.mistakeNotes?.trim() || null,
          correctionNotes: question.correctionNotes?.trim() || null,
          learningNotes: question.learningNotes?.trim() || null,
          preventionNotes: question.preventionNotes?.trim() || null,
          theoryReviewed: question.theoryReviewed,
          canExplain: question.canExplain,
          solvesSimilar: question.solvesSimilar,
          correctedAt: question.correctedAt
            ? new Date(question.correctedAt)
            : null,
          createdAt: question.createdAt
            ? new Date(question.createdAt)
            : undefined,
        };
      }),
    });
    await tx.errorReview.createMany({
      skipDuplicates: true,
      data: pending.flatMap((question) =>
        question.reviews.map((review) => ({
          // O id local da revisão só é único dentro da questão.
          id: importId(userId, 'review', `${question.id}/${review.id}`),
          userId,
          questionId: ids.questions.get(question.id)!,
          cycle: review.cycle,
          stage: review.stage,
          scheduledDate: review.scheduledDate,
          completedAt: review.completedAt ? new Date(review.completedAt) : null,
          result: review.result ?? null,
        })),
      ),
    });
  }
}
