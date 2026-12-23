import AsyncStorage from '@react-native-async-storage/async-storage';

import { isStudyTrack } from '../tracks/trackTypes';
import {
  ESSAY_AREA_MAP,
  ESSAY_STATUS_MAP,
  type Essay,
  type EssayArea,
  type EssayStatus,
} from './essayTypes';

/**
 * Formato antigo, de quando os dados ficavam só no aparelho. É lido apenas
 * para importar para a conta (`features/import`) e nunca é apagado.
 */
const ESSAYS_STORAGE_KEY = '@devroadmap/essays/v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isEssayStatus(value: unknown): value is EssayStatus {
  return typeof value === 'string' && value in ESSAY_STATUS_MAP;
}

function isEssayArea(value: unknown): value is EssayArea {
  return typeof value === 'string' && value in ESSAY_AREA_MAP;
}

function isValidScore(value: unknown): value is number | undefined {
  if (value === undefined) return true;
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 1000
  );
}

function isEssay(value: unknown): value is Essay {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.theme === 'string' &&
    value.theme.trim().length > 0 &&
    isEssayArea(value.area) &&
    (value.track === undefined || isStudyTrack(value.track)) &&
    isEssayStatus(value.status) &&
    isValidScore(value.score) &&
    (value.feedback === undefined || typeof value.feedback === 'string') &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export async function loadLocalEssays(): Promise<Essay[]> {
  const raw = await AsyncStorage.getItem(ESSAYS_STORAGE_KEY);
  if (raw === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Os dados das redações estão corrompidos.');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Os dados salvos das redações têm um formato inválido.');
  }

  return parsed.filter(isEssay);
}
