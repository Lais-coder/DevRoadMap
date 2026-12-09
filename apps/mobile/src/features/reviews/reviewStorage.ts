import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  REVIEW_DIFFICULTY_MAP,
  REVIEW_STATUS_MAP,
  type ReviewDifficulty,
  type ReviewStatus,
  type StudyReview,
} from './reviewTypes';

const REVIEWS_STORAGE_KEY = '@devroadmap/study-reviews/v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isReviewStatus(value: unknown): value is ReviewStatus {
  return typeof value === 'string' && value in REVIEW_STATUS_MAP;
}

function isReviewDifficulty(value: unknown): value is ReviewDifficulty {
  return typeof value === 'string' && value in REVIEW_DIFFICULTY_MAP;
}

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string';
}

function isStudyReview(value: unknown): value is StudyReview {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.taskId === 'string' &&
    value.taskId.length > 0 &&
    typeof value.taskTitleSnapshot === 'string' &&
    value.taskTitleSnapshot.trim().length > 0 &&
    isOptionalString(value.subjectIdSnapshot) &&
    isOptionalString(value.topicIdSnapshot) &&
    isReviewStatus(value.status) &&
    isReviewDifficulty(value.difficulty) &&
    isOptionalString(value.notes) &&
    typeof value.completedCount === 'number' &&
    Number.isInteger(value.completedCount) &&
    value.completedCount >= 0 &&
    isOptionalString(value.lastReviewedAt) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export async function loadStudyReviews(): Promise<StudyReview[]> {
  const raw = await AsyncStorage.getItem(REVIEWS_STORAGE_KEY);
  if (raw === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Os dados das revisões estão corrompidos.');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Os dados salvos das revisões têm um formato inválido.');
  }

  return parsed.filter(isStudyReview);
}

export async function saveStudyReviews(items: StudyReview[]): Promise<void> {
  await AsyncStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(items));
}
