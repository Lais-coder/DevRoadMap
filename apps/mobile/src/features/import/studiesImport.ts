import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Api } from '../auth/useApi';
import { isDemoItem } from '../demo/demoData';
import type { ErrorQuestion, MonthlyGoal } from '../errors/errorTypes';
import type { Essay } from '../essays/essayTypes';
import type { SubjectsSnapshot } from '../subjects/subjectsApi';
import type { StudyTask } from '../tasks/taskTypes';

/**
 * Quem importou os dados deste aparelho: `{ userId, importedAt }`. São duas
 * marcas porque disciplinas, conteúdos e atividades foram para a conta numa
 * versão anterior do app.
 */
const IMPORTED_KEYS = {
  studies: '@devroadmap/studies-import/v1',
  notebook: '@devroadmap/notebook-import/v1',
} as const;
/** Contas que escolheram não importar (ids). */
const DISMISSED_KEY = '@devroadmap/studies-import-dismissed/v2';

export interface LocalStudies extends SubjectsSnapshot {
  tasks: StudyTask[];
  questions: ErrorQuestion[];
  essays: Essay[];
  goals: MonthlyGoal[];
}

export const EMPTY_STUDIES: LocalStudies = {
  subjects: [],
  topics: [],
  tasks: [],
  questions: [],
  essays: [],
  goals: [],
};

/** Id local → id na API. */
export interface ImportedIds {
  subjects: Record<string, string>;
  topics: Record<string, string>;
  tasks: Record<string, string>;
  questions: Record<string, string>;
  essays: Record<string, string>;
  goals: Record<string, string>;
}

/**
 * O que levar para a conta: tudo o que a pessoa criou, sem os dados de
 * exemplo. Um exemplo só vai junto se algo dela depender dele.
 */
export function selectOwnStudies(
  local: LocalStudies,
): LocalStudies {
  const isOwn = (item: { id: string }) => !isDemoItem(item);
  const tasks = local.tasks.filter(isOwn);
  const questions = local.questions.filter(isOwn);
  const references = [...tasks, ...questions];

  const topicsById = new Map(local.topics.map((item) => [item.id, item]));
  const topicIds = new Set<string>();
  const addTopic = (id: string | undefined) => {
    let topic = id ? topicsById.get(id) : undefined;
    while (topic && !topicIds.has(topic.id)) {
      topicIds.add(topic.id);
      topic = topic.parentId ? topicsById.get(topic.parentId) : undefined;
    }
  };
  local.topics.filter(isOwn).forEach((item) => addTopic(item.id));
  references.forEach((item) => addTopic(item.topicId));

  const topics = local.topics.filter((item) => topicIds.has(item.id));
  const subjectIds = new Set(
    [...topics, ...references].map((item) => item.subjectId),
  );
  return {
    subjects: local.subjects.filter(
      (item) => isOwn(item) || subjectIds.has(item.id),
    ),
    topics,
    tasks,
    questions,
    essays: local.essays.filter(isOwn),
    goals: local.goals.filter(isOwn),
  };
}

function toIsoDate(value: string | undefined) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/** Repetir a importação não duplica: a API reconhece o que já recebeu. */
export function sendStudies(api: Api, studies: LocalStudies) {
  return api<ImportedIds>('/studies-import', {
    method: 'POST',
    body: {
      subjects: studies.subjects.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        color: item.color,
        tracks: [...new Set(item.tracks)],
        createdAt: toIsoDate(item.createdAt),
      })),
      topics: studies.topics.map((item) => ({
        id: item.id,
        subjectId: item.subjectId,
        parentId: item.parentId,
        title: item.title,
        status: item.status,
        priority: item.priority,
        notes: item.notes,
        studyLink: item.studyLink,
        createdAt: toIsoDate(item.createdAt),
      })),
      tasks: studies.tasks.map((item) => ({
        id: item.id,
        subjectId: item.subjectId,
        topicId: item.topicId,
        track: item.track,
        title: item.title,
        date: item.date,
        startTime: item.startTime,
        durationMinutes: item.durationMinutes,
        description: item.description,
        studyLink: item.studyLink,
        status: item.status,
      })),
      questions: studies.questions.map((item) => ({
        id: item.id,
        number: item.number,
        title: item.title,
        kind: item.kind,
        status: item.status,
        category: item.category,
        track: item.track,
        subjectId: item.subjectId,
        topicId: item.topicId,
        source: item.source,
        contentLabel: item.contentLabel,
        studyLink: item.studyLink,
        mistakeNotes: item.mistakeNotes,
        correctionNotes: item.correctionNotes,
        learningNotes: item.learningNotes,
        preventionNotes: item.preventionNotes,
        theoryReviewed: item.theoryReviewed,
        canExplain: item.canExplain,
        solvesSimilar: item.solvesSimilar,
        correctedAt: toIsoDate(item.correctedAt),
        createdAt: toIsoDate(item.createdAt),
        reviews: item.reviews.map((review) => ({
          id: review.id,
          cycle: review.cycle,
          stage: review.stage,
          scheduledDate: review.scheduledDate,
          completedAt: toIsoDate(review.completedAt),
          result: review.result,
        })),
      })),
      essays: studies.essays.map((item) => ({
        id: item.id,
        theme: item.theme,
        area: item.area,
        track: item.track,
        status: item.status,
        score: item.score,
        feedback: item.feedback,
        createdAt: toIsoDate(item.createdAt),
      })),
      goals: studies.goals.map((item) => ({
        id: item.id,
        track: item.track,
        month: item.month,
        text: item.text,
        done: item.done,
      })),
    },
  });
}

type ImportPart = keyof typeof IMPORTED_KEYS;

export async function isAlreadyImported(part: ImportPart) {
  return (await AsyncStorage.getItem(IMPORTED_KEYS[part])) !== null;
}

export async function markImported(userId: string) {
  const mark = JSON.stringify({ userId, importedAt: new Date().toISOString() });
  for (const key of Object.values(IMPORTED_KEYS)) {
    // Mantém o registro de quem já tinha importado a primeira parte.
    if ((await AsyncStorage.getItem(key)) === null) {
      await AsyncStorage.setItem(key, mark);
    }
  }
}

async function readDismissed(): Promise<string[]> {
  try {
    const parsed: unknown = JSON.parse(
      (await AsyncStorage.getItem(DISMISSED_KEY)) ?? '[]',
    );
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export async function isDismissedBy(userId: string) {
  return (await readDismissed()).includes(userId);
}

export async function markDismissed(userId: string) {
  const current = await readDismissed();
  await AsyncStorage.setItem(
    DISMISSED_KEY,
    JSON.stringify([...new Set([...current, userId])]),
  );
}
