import AsyncStorage from '@react-native-async-storage/async-storage';

import type { StudyTask } from './taskTypes';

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

function isStudyTask(value: unknown): value is StudyTask {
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
    (value.description === undefined ||
      typeof value.description === 'string') &&
    (value.studyLink === undefined || typeof value.studyLink === 'string') &&
    typeof value.completed === 'boolean'
  );
}

export async function loadStudyTasks(): Promise<StudyTask[]> {
  const storedValue = await AsyncStorage.getItem(STORAGE_KEY);
  if (storedValue === null) return [];

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(storedValue);
  } catch {
    throw new Error('Os dados das atividades estão corrompidos.');
  }

  if (!Array.isArray(parsedValue) || !parsedValue.every(isStudyTask)) {
    throw new Error('Os dados salvos das atividades têm um formato inválido.');
  }

  return parsedValue;
}

export async function saveStudyTasks(tasks: StudyTask[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
