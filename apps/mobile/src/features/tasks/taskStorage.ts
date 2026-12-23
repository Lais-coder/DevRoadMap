import AsyncStorage from '@react-native-async-storage/async-storage';

import { isStudyTrack } from '../tracks/trackTypes';
import { isValidStudyLink } from './studyLink';
import type { StudyTask, StudyTaskStatus } from './taskTypes';

/**
 * Formato antigo, de quando os dados ficavam só no aparelho. É lido apenas
 * para importar para a conta (`features/import`) e nunca é apagado.
 */
const STORAGE_KEY = '@devroadmap/tasks/v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function isValidTime(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match !== null;
}

function isStudyTaskStatus(value: unknown): value is StudyTaskStatus {
  return value === 'todo' || value === 'doing' || value === 'done';
}

interface StoredStudyTask extends Omit<StudyTask, 'status'> {
  status?: StudyTaskStatus;
}

function isStudyTask(value: unknown): value is StoredStudyTask {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    isValidDate(value.date) &&
    isValidTime(value.startTime) &&
    typeof value.durationMinutes === 'number' &&
    Number.isInteger(value.durationMinutes) &&
    value.durationMinutes > 0 &&
    value.durationMinutes <= 1440 &&
    (value.description === undefined ||
      typeof value.description === 'string') &&
    (value.studyLink === undefined || isValidStudyLink(value.studyLink)) &&
    (value.subjectId === undefined ||
      (typeof value.subjectId === 'string' && value.subjectId.length > 0)) &&
    (value.topicId === undefined ||
      (typeof value.topicId === 'string' && value.topicId.length > 0)) &&
    (value.track === undefined || isStudyTrack(value.track)) &&
    typeof value.completed === 'boolean' &&
    (value.status === undefined || isStudyTaskStatus(value.status))
  );
}

export async function loadLocalTasks(): Promise<StudyTask[]> {
  const storedValue = await AsyncStorage.getItem(STORAGE_KEY);
  if (storedValue === null) return [];

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(storedValue);
  } catch {
    throw new Error('Os dados das atividades estão corrompidos.');
  }

  if (!Array.isArray(parsedValue)) {
    throw new Error('Os dados salvos das atividades têm um formato inválido.');
  }

  return parsedValue.filter(isStudyTask).map((task) => {
    const status = task.status ?? (task.completed ? 'done' : 'todo');
    return {
      ...task,
      status,
      completed: status === 'done',
    };
  });
}
