import AsyncStorage from '@react-native-async-storage/async-storage';

import { isValidStudyLink } from '../tasks/studyLink';
import { isStudyTrack } from '../tracks/trackTypes';
import {
  ERROR_CATEGORY_MAP,
  ERROR_KIND_MAP,
  ERROR_STATUS_MAP,
  REVIEW_STAGE_MAP,
  type ErrorCategory,
  type ErrorQuestion,
  type ErrorReview,
  type MonthlyGoal,
} from './errorTypes';

const ERROR_QUESTIONS_STORAGE_KEY = '@devroadmap/error-questions/v2';
/** Formato antigo. É lido uma vez para a migração e nunca é apagado. */
const LEGACY_STORAGE_KEY = '@devroadmap/error-questions/v1';
const MONTHLY_GOALS_STORAGE_KEY = '@devroadmap/error-monthly-goals/v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isKeyOf(value: unknown, map: object) {
  return typeof value === 'string' && Object.hasOwn(map, value);
}

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string';
}

function isErrorReview(value: unknown): value is ErrorReview {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    Number.isInteger(value.cycle) &&
    isKeyOf(value.stage, REVIEW_STAGE_MAP) &&
    typeof value.scheduledDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.scheduledDate) &&
    isOptionalString(value.completedAt) &&
    (value.result === undefined ||
      value.result === 'success' ||
      value.result === 'fail')
  );
}

function isErrorQuestion(value: unknown): value is ErrorQuestion {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    Number.isInteger(value.number) &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    isKeyOf(value.kind, ERROR_KIND_MAP) &&
    isKeyOf(value.status, ERROR_STATUS_MAP) &&
    (value.category === undefined ||
      isKeyOf(value.category, ERROR_CATEGORY_MAP)) &&
    isOptionalString(value.source) &&
    (value.track === undefined || isStudyTrack(value.track)) &&
    isOptionalString(value.subjectId) &&
    isOptionalString(value.topicId) &&
    isOptionalString(value.contentLabel) &&
    isOptionalString(value.mistakeNotes) &&
    isOptionalString(value.correctionNotes) &&
    isOptionalString(value.learningNotes) &&
    isOptionalString(value.preventionNotes) &&
    (value.studyLink === undefined || isValidStudyLink(value.studyLink)) &&
    typeof value.theoryReviewed === 'boolean' &&
    typeof value.canExplain === 'boolean' &&
    typeof value.solvesSimilar === 'boolean' &&
    isOptionalString(value.correctedAt) &&
    Array.isArray(value.reviews) &&
    value.reviews.every(isErrorReview) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

const LEGACY_CATEGORIES: Record<
  string,
  { category?: ErrorCategory; label: string }
> = {
  content_gap: { category: 'content_gap', label: 'Falta de base' },
  interpretation: { category: 'interpretation', label: 'Interpretação' },
  careless: { category: 'careless', label: 'Desatenção' },
  formula_rule: { category: 'memorization', label: 'Fórmula / Regra' },
  // Sem equivalente na nova classificação: precisam de um novo diagnóstico.
  time_pressure: { label: 'Tempo' },
  other: { label: 'Outro' },
};

/**
 * Converte os registros do formato antigo. As questões não dominadas voltam
 * para "Pendente", porque a correção antiga não tinha todos os passos.
 */
export function migrateLegacyQuestions(items: unknown[]): ErrorQuestion[] {
  const text = (value: unknown) =>
    typeof value === 'string' && value.trim() ? value : undefined;

  return items
    .filter(isRecord)
    .filter((item) => text(item.id) && text(item.title))
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
    .map((item, index) => {
      const legacy = LEGACY_CATEGORIES[String(item.category)];
      const notes = [
        text(item.mistakeNotes),
        legacy && !legacy.category
          ? `Motivo anterior: ${legacy.label}.`
          : undefined,
        typeof item.reviewCount === 'number' && item.reviewCount > 0
          ? `Revisões registradas antes do novo cronograma: ${item.reviewCount}.`
          : undefined,
      ].filter(Boolean);
      const createdAt = text(item.createdAt) ?? new Date().toISOString();
      return {
        id: String(item.id),
        number: index + 1,
        title: String(item.title),
        kind: 'wrong' as const,
        source: text(item.source),
        subjectId: text(item.subjectId),
        topicId: text(item.topicId),
        category: legacy?.category,
        studyLink: isValidStudyLink(item.studyLink)
          ? item.studyLink
          : undefined,
        status:
          item.status === 'mastered'
            ? ('recovered' as const)
            : ('pending' as const),
        mistakeNotes: notes.length > 0 ? notes.join('\n') : undefined,
        correctionNotes: text(item.correctionNotes),
        theoryReviewed: false,
        reviews: [],
        canExplain: false,
        solvesSimilar: false,
        createdAt,
        updatedAt: text(item.updatedAt) ?? createdAt,
      };
    })
    .reverse();
}

async function readList(key: string): Promise<unknown[] | null> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return null;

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
  return parsed;
}

export async function loadErrorQuestions(): Promise<ErrorQuestion[]> {
  const current = await readList(ERROR_QUESTIONS_STORAGE_KEY);
  if (current) return current.filter(isErrorQuestion);

  const legacy = await readList(LEGACY_STORAGE_KEY);
  if (!legacy) return [];
  const migrated = migrateLegacyQuestions(legacy);
  await saveErrorQuestions(migrated);
  return migrated;
}

export async function saveErrorQuestions(
  items: ErrorQuestion[],
): Promise<void> {
  await AsyncStorage.setItem(
    ERROR_QUESTIONS_STORAGE_KEY,
    JSON.stringify(items),
  );
}

function isMonthlyGoal(value: unknown): value is MonthlyGoal {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    (value.track === undefined || isStudyTrack(value.track)) &&
    typeof value.month === 'string' &&
    typeof value.text === 'string' &&
    typeof value.done === 'boolean'
  );
}

export async function loadMonthlyGoals(): Promise<MonthlyGoal[]> {
  const items = await readList(MONTHLY_GOALS_STORAGE_KEY);
  return items?.filter(isMonthlyGoal) ?? [];
}

export async function saveMonthlyGoals(items: MonthlyGoal[]): Promise<void> {
  await AsyncStorage.setItem(MONTHLY_GOALS_STORAGE_KEY, JSON.stringify(items));
}
