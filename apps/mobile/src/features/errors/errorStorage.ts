import AsyncStorage from '@react-native-async-storage/async-storage';

import { isValidStudyLink } from '../tasks/studyLink';
import {
  ERROR_CATEGORY_MAP,
  ERROR_STATUS_MAP,
  type ErrorCategory,
  type ErrorQuestion,
  type ErrorStatus,
} from './errorTypes';

const ERROR_QUESTIONS_STORAGE_KEY = '@devroadmap/error-questions/v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isErrorStatus(value: unknown): value is ErrorStatus {
  return typeof value === 'string' && value in ERROR_STATUS_MAP;
}

function isErrorCategory(value: unknown): value is ErrorCategory {
  return typeof value === 'string' && value in ERROR_CATEGORY_MAP;
}

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string';
}

function isErrorQuestion(value: unknown): value is ErrorQuestion {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    isOptionalString(value.source) &&
    isOptionalString(value.subjectId) &&
    isOptionalString(value.topicId) &&
    isErrorCategory(value.category) &&
    isErrorStatus(value.status) &&
    isOptionalString(value.mistakeNotes) &&
    isOptionalString(value.correctionNotes) &&
    (value.studyLink === undefined || isValidStudyLink(value.studyLink)) &&
    typeof value.reviewCount === 'number' &&
    Number.isInteger(value.reviewCount) &&
    value.reviewCount >= 0 &&
    isOptionalString(value.lastReviewedAt) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export async function loadErrorQuestions(): Promise<ErrorQuestion[]> {
  const raw = await AsyncStorage.getItem(ERROR_QUESTIONS_STORAGE_KEY);
  if (raw === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Os dados do caderno de erros estão corrompidos.');
  }

  if (!Array.isArray(parsed)) {
    throw new Error(
      'Os dados salvos do caderno de erros têm um formato inválido.',
    );
  }

  return parsed.filter(isErrorQuestion);
}

export async function saveErrorQuestions(
  items: ErrorQuestion[],
): Promise<void> {
  await AsyncStorage.setItem(
    ERROR_QUESTIONS_STORAGE_KEY,
    JSON.stringify(items),
  );
}
