import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Api } from '../auth/useApi';
import { isDemoItem } from '../demo/demoData';
import type { ErrorQuestion } from '../errors/errorTypes';
import type { SubjectsSnapshot } from '../subjects/subjectsApi';
import type { StudyTask } from '../tasks/taskTypes';

/** Quem importou os dados deste aparelho: `{ userId, importedAt }`. */
const IMPORTED_KEY = '@devroadmap/studies-import/v1';
/** Contas que escolheram não importar (ids). */
const DISMISSED_KEY = '@devroadmap/studies-import-dismissed/v1';

export interface LocalStudies extends SubjectsSnapshot {
  tasks: StudyTask[];
}

/** Id local → id na API. */
export interface ImportedIds {
  subjects: Record<string, string>;
  topics: Record<string, string>;
  tasks: Record<string, string>;
}

/**
 * O que levar para a conta: tudo o que a pessoa criou, sem os dados de
 * exemplo. Um exemplo só vai junto se algo dela depender dele.
 */
export function selectOwnStudies(
  local: LocalStudies,
  questions: ErrorQuestion[],
): LocalStudies {
  const isOwn = (item: { id: string }) => !isDemoItem(item);
  const tasks = local.tasks.filter(isOwn);
  const references = [...tasks, ...questions.filter(isOwn)];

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
  };
}

function toIsoDate(value: string) {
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
    },
  });
}

/** Aponta a questão para a disciplina e o conteúdo que agora estão na API. */
export function relinkQuestion(
  question: ErrorQuestion,
  ids: ImportedIds,
): ErrorQuestion {
  const { subjectId, topicId } = question;
  return {
    ...question,
    subjectId: subjectId && (ids.subjects[subjectId] ?? subjectId),
    topicId: topicId && (ids.topics[topicId] ?? topicId),
  };
}

export async function isAlreadyImported() {
  return (await AsyncStorage.getItem(IMPORTED_KEY)) !== null;
}

export async function markImported(userId: string) {
  await AsyncStorage.setItem(
    IMPORTED_KEY,
    JSON.stringify({ userId, importedAt: new Date().toISOString() }),
  );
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
